import styles from "./inline-spinner.module.css";

type InlineSpinnerProps = {
  size?: number;
};

export function InlineSpinner({ size = 14 }: InlineSpinnerProps) {
  return (
    <span
      className={styles.spinner}
      aria-hidden="true"
      style={{ width: size, height: size }}
    />
  );
}
