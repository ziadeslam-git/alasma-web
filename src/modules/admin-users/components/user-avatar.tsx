import styles from './users.module.css';

// design/site.css .avatar: the first letter of the name on the green disc.
export function UserAvatar({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className={styles.avatar}>
      {Array.from(name.trim())[0] ?? ''}
    </span>
  );
}
