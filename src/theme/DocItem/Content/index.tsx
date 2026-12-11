import type {ReactNode} from 'react';
import OriginalContent from '@theme-original/DocItem/Content';
import MarkdownActions from '@site/src/components/MarkdownActions';
import styles from './styles.module.css';

type Props = {children: ReactNode};

export default function DocItemContent({children}: Props): ReactNode {
  return (
    <div className={styles.docContent}>
      <OriginalContent>{children}</OriginalContent>
      <MarkdownActions />
    </div>
  );
}
