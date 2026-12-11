import type { ReactNode, RefObject } from "react";
import { cls } from "./ui";

type Props = {
  ref: RefObject<HTMLDialogElement | null>;
  label?: string;
  children: ReactNode;
};

export function Lightbox({ ref, label, children }: Props) {
  const close = () => ref.current?.close();

  return (
    <dialog ref={ref} aria-label={label} className={`cursor-zoom-out ${cls.lightbox}`} onClick={close}>
      {children}
    </dialog>
  );
}
