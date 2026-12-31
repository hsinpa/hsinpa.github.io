---
title: Designing a Transformer for stock prices
summary: A Transformer I built in PyTorch to predict the next 5 days of a stock from its last 100, and how I decided on each part.
section: tech-sharing
date: Oct 2024 – Jan 2025
category: Machine learning
tags: [Python (PyTorch)]
links:
  github: https://github.com/hsinpa/Trading_algorithm
# The page is about why and how the User made each decision, not a list of what went wrong (the User's call, Dec 2026).
# It is a Transformer trained on prices, not an LLM: don't call it one.
# The page describes the main branch; local_transformer is a later version of the model.
# No cover: the project only ever ran in a terminal, so there are no pictures of it.
---

## Why I made it

A friend and I were already traders, and we were curious about using a Transformer to predict stock prices, especially the kind designed for time series.

I already knew the Transformer from language models: earlier that year, I gave a [talk on how an LLM reads text](/experience/viewsonic/generative-ai/tech-sharing) to my team. This time I wanted to design one myself, for prices instead of words.

## The task

The model reads the last 100 trading days of a stock and predicts the next 5. For each day it gets:

- **The stock itself:** the open, high, low and close price, and the volume, which is the number of shares traded.
- **The market around it:** the SOX, an index of semiconductor companies, because stocks often move together with their market.

## Choosing a model architecture

Prices are a time series, so the order of the days matters. I looked at three options:

- **ARIMA**, a classic statistical method for time series. It predicts the next values from the recent ones with a linear formula, and assumes that the size of the ups and downs stays about the same over time. Stock prices don't behave like that: a calm month can be followed by a very volatile one.
- **XGBoost**, a popular method based on decision trees. It has a similar problem with prices that change a lot, because it can't predict a value outside the range it was trained on. It also works on a table, so I would first have to summarize the 100 days into columns, such as a 20-day average.
- **A Transformer.** It reads the days directly as a sequence, can take several series at once, and learns by itself which days to use.

I chose the Transformer.

## Dataset

I downloaded the daily prices of 93 large US companies from Yahoo Finance, from 1998 at the earliest to 2024. For every stock, I also downloaded two market indexes for the same days: the S&P 500 and the SOX. The model on this page reads the SOX.

One sample is a window of 105 days: 100 days as the input and the next 5 as the answer. The window then moves forward by one day to make the next sample.

Each sample belongs to one company, and the samples of all companies are mixed for training. I split each stock by date before cutting the windows: 80% for training, 10% for validation and 10% for testing. If I had cut the windows first, the same days could appear in both training and testing.

## Preparing the prices

Raw numbers don't work as input. A price can be 30 while the volume on the same day is 200 million, and one stock costs ten times more than another. I tried three kinds of input:

| Input | What I found |
|---|---|
| Raw values | The training went badly, because the largest numbers outweigh the rest |
| Tanh, which squeezes every number to between -1 and 1 | Almost any price becomes 1, so the differences between days disappear |
| Standardization | Keeps the shape of the price curve, at the same scale for every stock |

**I chose standardization because I can get the original number back**, or something very close to it. The model should answer with a price, not with a number between -1 and 1. Tanh doesn't allow that: once almost every price has become 1, there is no way to tell which price it was.

Standardization subtracts the average, then divides by the standard deviation, which is how much the values usually vary. To go back, I do the same steps in reverse:

```python
standardized = (price - average) / deviation
price = standardized * deviation + average
```

I keep the average and the deviation of each row, and use them to turn the model's output back into real prices. The loss is then calculated on those prices. Both numbers come only from the 100 input days, because including the 5 days to predict would give the model information from the future.

## Input embedding

A Transformer doesn't read prices directly. It reads a sequence of tokens, and each token is a list of numbers called an embedding. The length of that list is its number of dimensions, or dims. So before the first block, I had to decide two things: what one token holds, and how to turn it into an embedding.

### Choosing the structure of a token

In a language model, a token is roughly a word, so the text already decides what goes into each one. A sample of prices is a table of numbers instead, with one row per value and one column per day:

| One sample | Shape (rows, days) | Rows |
|---|---|---|
| Input | `(6, 100)` | Open, high, low, close, volume, index |
| Label, the real answer | `(5, 5)` | Open, high, low, close, volume |

The label has no index row, because the index is only there to help the prediction. I had to choose how to cut the `(6, 100)` input into tokens, which decides how much context each token holds.

I read two papers about this, and their code on GitHub:

- **[iTransformer](https://arxiv.org/abs/2310.06625)** doesn't cut the days at all. Each row becomes one token that holds its whole sequence, so all 100 days of the close price are a single token, and the whole sample is only 6 tokens. The attention then compares rows with each other, not days. I started with this idea, and one of my attention versions is adapted from its code.
- **[PatchTST](https://arxiv.org/abs/2211.14730)** cuts each row into short pieces of a few days, called patches, and each patch becomes one token. The attention can then compare different periods of time. The idea comes from the [Vision Transformer](https://arxiv.org/abs/2010.11929), which does it with images. I used patches in my model.

| Structure | One token holds | Tokens in one sample |
|---|---|---|
| The original Transformer | One day, all 6 rows | 100 |
| iTransformer | All 100 days, one row | 6 |
| **Patches, from PatchTST: my choice** | 10 days, one row | 96 (16 per row) |

### Patches

A single day has very little information, and 100 days in one token is a lot to put together. A patch of 10 days is in between, and long enough to show a short rise or drop.

```mermaid
flowchart TB
  row["One row, e.g. the close price: 100 days"]
  row --> p1["Days 1 – 10"]
  row --> p2["Days 7 – 16"]
  row --> p3["…"]
  row --> p4["Days 91 – 100"]
```

- **The patches overlap.** Each one starts 6 days after the last, so a move that is cut off at the end of one patch is still in the next. Every row becomes 16 patches.
- **All rows go into one sequence.** I wanted to remove one dimension, so the input is a plain list of tokens, like a text. It also lets a volume patch look at the close price:

```python
# First version, as in PatchTST: each row on its own, (6 rows, 16 patches, 512 dims)
for row in rows:
    output = transformer_blocks(row.patches)

# Later: all rows together, (96 patches, 512 dims)
sequence = open.patches + high.patches + low.patches + close.patches + sox.patches + volume.patches
output = transformer_blocks(sequence)
```

### From a patch to an embedding

A language model looks up the embedding of each token in a table. A price can be any number, so a table doesn't work. I used a linear layer instead, which turns the 10 values of a patch into 512 dims. The prices, the volume and the index all go through the same steps:

```python
rows = [open, high, low, close, sox, volume]  # 100 days each
tokens = []

for row_id, row in enumerate(rows):
    # Each row uses its own average and deviation
    row = (row - mean(row)) / std(row)

    # 16 patches of 10 days, a new one every 6 days
    patches = split(row, size=10, step=6)

    for position, patch in enumerate(patches):
        token = linear(patch)  # 10 -> 512 dims, same layer for every row
        token += position_embedding[position]
        token += row_embedding[row_id]

        tokens.append(dropout(layer_norm(token)))

output = transformer_blocks(tokens)  # one sequence with all rows
```

The linear layer only sees 10 values, so I add two more embeddings, both learned during training:

- **Position embedding.** Which part of the 100 days the patch covers.
- **Row embedding.** What the values are: open, high, low, close, volume or index.

### Adding more exogenous variables

An exogenous variable is a value from outside the stock that can help explain its price. The model reads it, but doesn't have to predict it. A market index is one, and there are many more to try: another index such as the S&P 500, interest rates or the oil price.

I wanted a design where adding one is easy. Because every row is cut into patches on its own, a new variable is just one more row, and the rest stays the same:

| Part | With one more variable |
|---|---|
| Input | One more row of 100 days, standardized on its own, so its unit doesn't matter |
| Tokens | 16 more |
| Linear layer and Transformer blocks | Same size, shared by all rows |
| Row embedding | One new embedding of 512 dims, the only new part to learn |
| Label | Same `(5, 5)` |

The model has to be trained again, but it hardly gets bigger. What grows is the work in the attention, because it compares the tokens with each other. Going from 6 rows to 10 means 160 tokens instead of 96, and almost three times as many comparisons. So the design can take more variables, but each one should be useful enough to be worth its cost.

### Embedding size

My friend and I often discussed how big the embedding should be. He wanted it large, because a small embedding might not carry the important information well. I tried both large and small ones:

| One token | Input | Embedding size I tried (dims) |
|---|---|---|
| A full row | 100 days | 1,024 and 2,048 |
| A patch | 10 days | 64, 256, 512 and 768 |

I started big, with 2,048 for each row. His argument makes sense there, because one token holds 100 days. But a large size is expensive: doubling it makes the Transformer blocks about four times larger. A patch holds only 10 days, so I chose 512.

### Company label

One model learns from several stocks, and Apple doesn't move like Tesla. So in an earlier version, when one token was still a full row, I gave each company a number and added it to every token:

```python
company_ids = {"AAPL": 1, "TSLA": 2, "MSFT": 3}

company_row = [company_ids[stock], 0, 0, ..., 0]  # an extra row, 100 numbers
company_embedding = linear(company_row)  # 100 -> 1,024 dims

for token in tokens:  # open, high, low, close, volume
    token += company_embedding
```

## Designing the network

I wrote the attention, the Transformer blocks and the training loop in PyTorch instead of using a ready-made model. That way I could set the size and change any part.

### Architecture

The input has 6 rows. Each row is one kind of value, over the same 100 days:

| 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|
| Open | High | Low | Close | SOX | Volume |

```mermaid
flowchart TB
  input["6 rows,<br/>100 days each"] --> embed["96 patches,<br/>16 per row"]
  embed --> blocks["12 Transformer<br/>blocks"]
  blocks --> scale["Output layers,<br/>row by row"]
  scale --> output["6 rows,<br/>next 5 days each"]
```

- **Attention across time and rows, with a causal mask.** Each patch looks at itself and every patch before it in the sequence, the same way GPT reads a text.
- **One forecast per row.** Each row, such as the close price, gets its own next 5 days.

### Output layers

After the blocks, each row is still 16 patches, but the answer is 5 prices. I tried three ways to get there:

1. **One linear layer.** It turns all the patches of a row into 5 numbers at once.
2. **An average.** Every patch makes its own forecast, and the result is the average. But then the oldest patch counts as much as the newest.
3. **Several layers.** The 16 patches of a row are joined into 8,192 dims, and six layers reduce them to 5 step by step: 8,192 → 6,670 → 3,599 → 1,288 → 305 → 48 → 5.

I chose the third. It keeps the order of the patches, and has more layers to combine them.

### Model size

With an embedding size of 512, 12 blocks and 8 attention heads, the model has about 120 million parameters. About 38 million are in the Transformer blocks, and most of the rest are in the output layers, because they take all 16 patches of a row as input.

## Choosing the loss function

The loss function measures how wrong a prediction is, and the model learns by making that number smaller. I started with the mean squared error: the average of the squared difference between the predicted and the real price. The volume is scaled down first, because its numbers are so much larger than the prices.

But a trader also cares about the direction. A prediction can be close to the real price and still go up when the stock goes down. So my friend provided a loss function for this, with four more parts to add to mine:

- **Direction.** Does the price go up or down over the 5 days?
- **Lowest price.** How far does it fall from the first day?
- **Highest price.** How far does it rise from the first day?
- **A valid day.** The high can't be below the open, the close or the low.

This was an experiment, to see if the extra parts would help the loss converge. I trained with them for a few days, then went back to the simpler loss.

## Result

The predictions were not good enough to trade with. Looking back today, I was very naive. Price and volume may be enough to tell what happens in the next minute, but I wanted to predict days, and from what I see now, that is impossible. The future isn't in the data: the US president can suddenly announce something, and the market crumbles.

It was still good practice. By playing around with the Transformer, I learned to change a model's architecture myself, and to compose it from different ideas in various papers.
