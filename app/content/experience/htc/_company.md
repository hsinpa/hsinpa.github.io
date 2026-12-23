---
name: HTC
team: Viveport
role: Senior Viveport Developer
period:
  start: "2018"
  end: "2021"
location: Taiwan
logo: /images/logo/htc_logo.png
summary: Extended Viveport Video, HTC's VR video player, with faster loading, 3D subtitles, subscriptions and a 6-DoF mode on four VR platforms; also built the VR app for friDay影音.
tags: [Unity (C#), VR, Android (Java)]
order: 4
# Viveport Video has its own page (viveport-video.md); its card comes from that file.

projects:
  - title: friDay影音 VR
    period: "2021"
    summary: Built the UI layout, controller input and seamless switching between 3D viewing scenes for the VR app of the friDay影音 streaming service.
    bullets:
      - Handled all UI alignment and controller input.
      - Switched seamlessly between 3D viewing scenes, such as a home theater, outer space and an open-air cinema.
    tags: [Unity (C#), VR]
    images:
      - src: /images/experience/htc/friday-01.png
        alt: The friDay影音 catalog on a big screen in VR, over a night-time city
      - src: /images/experience/htc/friday-02.webp
        alt: "The scene picker in friDay影音 VR: home theater, space, theater and open-air cinema"
    links:
      website: https://www.viveport.com/1cb9ee7d-8752-4843-a6cd-25b89af9c265

hackathons:
  # HTC Viveport internal hackathons.
  - title: ViveFunding, 2nd HTC Viveport Hackathon
    period: Aug 2018  # the deck is dated 2018.08.31
    summary: Viveport was losing subscribers almost as fast as it gained them. Our team of four pitched two ideas to keep them.
    bullets:
      - "**Unused quota comes back.** Games you skip from your five a month can be spent elsewhere."
      - "**ViveFunding.** Crowdfunding inside Viveport, where you back new VR games with your quota."
    tags: [Business model]
    images:
      - src: /images/experience/htc/vivefunding-hackathon.webp
        alt: "Pitch slide: subscription leads to crowdfunding, then more investment, developers, quality content and subscribers"
    links:
      slides: https://docs.google.com/presentation/d/1BNu9ytKXBc01om1lg80yxYQyJDBL8qcS1MWflOCBJ4Y/edit?usp=sharing

  - title: True Automation, HTC Viveport Hackathon
    period: May 2018
    summary: Came up with and built a record-and-replay integration test system, which records a user's UI interactions and replays them as a test, instead of writing UI tests by hand.
    tags: [Test framework]
    links:
      slides: https://docs.google.com/presentation/d/1HreZAtkLTn8elj2SrwPK4sojxRJhGidOTmIu-57XqnE/edit?usp=sharing
---

HTC makes the VIVE virtual reality headsets, and Viveport is its app store and subscription service for VR. On the Viveport team I built video apps for the headset, mainly Viveport Video, a VR video player, which was my main project there. HTC also partnered with friDay影音, a Taiwanese video streaming service, and our team built its VR app.

My work on Viveport Video also led to a project of my own: [turning 2D video into 3D](/projects/3d-video-from-depth) with a small neural network and Unity.
