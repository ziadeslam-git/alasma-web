import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { SoonCheckbox } from '@/shared/ui/soon';

import { HouseMedal } from './house-medal';

describe('HouseMedal', () => {
  it('names the medal for assistive technology', () => {
    render(<HouseMedal />);

    expect(screen.getByRole('img', { name: messages.catalog.houseMedal })).toBeInTheDocument();
  });
});

describe('SoonCheckbox', () => {
  it('draws a disabled box with a visible soon badge', () => {
    render(<SoonCheckbox ariaLabel="select" />);

    expect(screen.getByRole('checkbox', { name: 'select' })).toBeDisabled();
    expect(screen.getByText(messages.site.soon)).toBeVisible();
  });
});
