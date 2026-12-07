import { Fragment, type ReactNode } from 'react';
import type { FooterContactContentProps } from './global-footer.props';

/** Shared by the CMS placeholder and Storybook; content and destinations belong to the caller. */
export function FooterContactContent({ items }: FooterContactContentProps) {
  const groups: ReactNode[] = [];
  let contact: ReactNode[] = [];

  const flushContact = (hasFollowingContent = false) => {
    if (!contact.length) return;
    groups.push(
      <div
        key={`contact-${groups.length}`}
        className={`grid gap-0 pb-aha-spacing-inset-xl ${hasFollowingContent ? 'mb-aha-spacing-gap-2xl' : ''}`}
      >
        {contact.map((content, index) => (
          <div
            key={`contact-item-${index}`}
            className={index === 0 ? undefined : 'mt-(--aha-space-24)'}
          >
            {content}
          </div>
        ))}
      </div>
    );
    contact = [];
  };

  for (let index = 0; index < items.length;) {
    const item = items[index];
    if (item.kind === 'other') {
      flushContact(true);
      groups.push(<Fragment key={item.id}>{item.content}</Fragment>);
      index++;
      continue;
    }

    const run = [];
    while (index < items.length && items[index].kind === item.kind) {
      const child = items[index++];
      run.push(<Fragment key={child.id}>{child.content}</Fragment>);
    }

    if (item.kind === 'action') {
      contact.push(
        <div
          key={item.id}
          className="flex flex-wrap items-start gap-0 md:grid md:grid-cols-1 md:justify-items-start"
        >
          {run.map((content, index) => (
            <div
              key={`action-${index}`}
              className={
                index === run.length - 1
                  ? undefined
                  : 'mb-aha-spacing-gap-sm me-aha-spacing-gap-sm md:me-0'
              }
            >
              {content}
            </div>
          ))}
        </div>
      );
    } else if (run.length > 1) {
      contact.push(
        <div key={item.id} className="grid grid-cols-2 gap-0 md:grid-cols-1">
          {run.slice(0, 2).map((content, index) => (
            <div
              key={`detail-${index}`}
              className={
                index === 0 ? 'me-(--aha-space-24) md:me-0 md:mb-(--aha-space-24)' : undefined
              }
            >
              {content}
            </div>
          ))}
        </div>,
        ...run.slice(2).map((content, index) => <div key={`detail-extra-${index}`}>{content}</div>)
      );
    } else {
      contact.push(...run);
    }
  }
  flushContact();

  return <div className="mb-aha-spacing-inset-2xl grid content-start gap-0">{groups}</div>;
}
