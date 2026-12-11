import type {ReactNode} from 'react';
import Root from '@theme-original/Root';
import FeedbackWidget from '@site/src/components/FeedbackWidget';

type Props = {
  children: ReactNode;
};

export default function RootWrapper({children}: Props): ReactNode {
  return (
    <Root>
      {children}
      <FeedbackWidget />
    </Root>
  );
}
