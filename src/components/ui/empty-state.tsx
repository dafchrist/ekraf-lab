import styles from "./empty-state.module.css";

type EmptyStateProps = {
  title: string;
  message: string;
};

export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <div className={styles.wrap}>
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  );
}
