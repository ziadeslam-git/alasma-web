'use client';

import { useEffect, useState } from 'react';

import { listPackageOptions, type PackageOption } from '../api/requests-api';

// The package filter's options. A failure (no Packages.Manage, network) just leaves the filter empty and hidden.
export function usePackageOptions(): PackageOption[] {
  const [options, setOptions] = useState<PackageOption[]>([]);

  useEffect(() => {
    let isActive = true;

    listPackageOptions()
      .then((items) => {
        if (isActive) setOptions(items);
      })
      .catch(() => {
        if (isActive) setOptions([]);
      });

    return () => {
      isActive = false;
    };
  }, []);

  return options;
}
