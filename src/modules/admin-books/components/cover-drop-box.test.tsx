import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';

import { CoverDropBox } from './cover-drop-box';

const copy = messages.admin.bookForm;

describe('CoverDropBox', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:cover');
    URL.revokeObjectURL = vi.fn();
  });

  it('draws the frame text and hands a valid picked file to the form', async () => {
    const onPick = vi.fn();

    render(<CoverDropBox onPick={onPick} />);
    expect(screen.getByText(copy.coverDropTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.coverDropHint)).toBeInTheDocument();

    const file = new File(['x'], 'cover.png', { type: 'image/png' });

    await userEvent.upload(screen.getByLabelText(copy.fields.cover), file);

    expect(onPick).toHaveBeenCalledWith(file);
    expect(screen.getByRole('img', { name: messages.admin.uploader.previewAlt })).toHaveAttribute(
      'src',
      'blob:cover',
    );
    expect(screen.getByText(copy.coverReplace)).toBeInTheDocument();
  });

  it('refuses a file of the wrong type with the shared message and does not pick it', async () => {
    const onPick = vi.fn();

    render(<CoverDropBox onPick={onPick} />);
    await userEvent.upload(
      screen.getByLabelText(copy.fields.cover),
      new File(['x'], 'cover.gif', { type: 'image/gif' }),
      { applyAccept: false },
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(messages.admin.uploader.typeError);
    expect(onPick).not.toHaveBeenCalled();
  });

  it('shows the stored cover until a new file is picked', () => {
    render(<CoverDropBox currentUrl="https://img.test/c.jpg" onPick={vi.fn()} />);

    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://img.test/c.jpg');
  });
});
