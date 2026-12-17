'use client';

import { useId, useState } from 'react';

import { Icon } from '@/shared/ui/icon';
import { Input } from '@/shared/ui/input';

import { matchesOption, type SelectOption } from '../url/select-options';
import { FilterOption } from './filter-option';
import styles from './filter-radio-list.module.css';

export type FilterRadioListProps = {
  allLabel: string;
  // Shows a text filter above the list (the design has one for authors). The text is the only local state.
  search?: { label: string; noMatchLabel: string };
  onChange: (value: string | undefined) => void;
  options: readonly SelectOption[];
  value: string | undefined;
};

// One choice among many, plus "all". The API takes a single value for category, author and publisher, so these are
// radios (the design's author checkboxes would promise a multi-select the backend does not have).
export function FilterRadioList({
  allLabel,
  onChange,
  options,
  search,
  value,
}: FilterRadioListProps) {
  const name = useId();
  const [searchText, setSearchText] = useState('');
  const needle = searchText.trim().toLowerCase();

  const selected = options.find((option) => matchesOption(option, value));
  // A value in the URL that is not in the list (for example an author beyond the first page) is still shown, checked.
  const unknownValue = value !== undefined && !selected ? value : undefined;
  const visible = needle
    ? options.filter((option) => option === selected || option.label.toLowerCase().includes(needle))
    : options;
  // Each top-level category with the categories under it; the group that holds the choice is the open one (green band); every group with children shows its line.
  const groups = visible.reduce<SelectOption[][]>((all, option) => {
    const last = all[all.length - 1];
    if (last && (option.depth ?? 0) > 0) last.push(option);
    else all.push([option]);
    return all;
  }, []);

  return (
    <div className={styles.wrapper}>
      {search ? (
        <Input
          aria-label={search.label}
          className={styles.search}
          endAdornment={<Icon name="search" size="sm" />}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder={search.label}
          type="search"
          value={searchText}
        />
      ) : null}
      <div className={styles.list}>
        <FilterOption
          checked={value === undefined}
          kind="radio"
          label={allLabel}
          name={name}
          onChange={() => onChange(undefined)}
        />
        {unknownValue ? (
          <FilterOption
            checked
            kind="radio"
            label={unknownValue}
            name={name}
            onChange={() => undefined}
          />
        ) : null}
        {groups.map((group) => {
          const isOpen = group.length > 1 && group.includes(selected as SelectOption);
          // Only the direct children join the line; deeper levels are just indented under theirs.
          const lastChildIndex = group.findLastIndex((option) => option.depth === 1);

          return (
            <div
              className={styles.group}
              data-open={isOpen || undefined}
              key={`${group[0]?.value}-${group[0]?.label}`}
            >
              {group.map((option, index) => (
                <FilterOption
                  checked={option === selected}
                  depth={option.depth ?? 0}
                  key={`${option.value}-${option.label}`}
                  kind="radio"
                  label={option.label}
                  name={name}
                  onChange={() => onChange(option.value)}
                  tree={
                    group.length > 1
                      ? index === 0
                        ? 'parent'
                        : option.depth === 1
                          ? index === lastChildIndex
                            ? 'last'
                            : 'child'
                          : undefined
                      : undefined
                  }
                  value={option.value}
                />
              ))}
            </div>
          );
        })}
        {search && needle && visible.every((option) => option === selected) ? (
          <p className={styles.none}>{search.noMatchLabel}</p>
        ) : null}
      </div>
    </div>
  );
}
