'use client';

import { useEffect, useState } from 'react';

import {
  listAuthorOptions,
  listCategories,
  listPublishers,
  type AuthorOption,
  type CategoryNode,
  type PublisherOption,
} from '../api/admin-book-form-api';
import { listStaffBookOptions } from '../api/book-request-submit-api';

export type BookOptions = {
  authors: AuthorOption[];
  categories: { id: number; name: string }[];
  publishers: PublisherOption[];
};

// The tree of sections as one list. A child shows its parent in front ("روايات / تاريخية"), so two sections with the
// same name stay apart in a box.
function flattenCategories(nodes: readonly CategoryNode[], parent = ''): BookOptions['categories'] {
  return nodes.flatMap((node) => {
    const name = parent === '' ? node.name : `${parent} / ${node.name}`;

    return [{ id: node.id, name }, ...flattenCategories(node.children, name)];
  });
}

type Settled = { error: boolean; options: BookOptions | null };

// The three lists the form picks from, loaded once together. `isLoading` is derived: no state is set in the effect
// before the answer arrives.
export function useBookOptions(forStaff = false) {
  const [settled, setSettled] = useState<Settled | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isActive = true;

    const load = forStaff
      ? listStaffBookOptions()
      : Promise.all([listAuthorOptions(), listCategories(), listPublishers()]).then(
          ([authors, tree, publishers]) => ({
            authors,
            categories: flattenCategories(tree),
            publishers,
          }),
        );

    load
      .then((options) => {
        if (isActive) setSettled({ error: false, options });
      })
      .catch(() => {
        if (isActive) setSettled({ error: true, options: null });
      });

    return () => {
      isActive = false;
    };
  }, [attempt, forStaff]);

  return {
    error: settled?.error ?? false,
    isLoading: settled === null,
    options: settled?.options ?? null,
    retry: () => {
      setSettled(null);
      setAttempt((count) => count + 1);
    },
  };
}
