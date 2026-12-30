
/* Pure filtering functions for the internship board. */
(function (root) {
  'use strict';

  function normalise(text) {
    return String(text ?? '').trim().toLowerCase();
  }

  function matchesQuery(item, query) {
    const q = normalise(query);

    if (!q) return true;

    const searchable = [
      item.title,
      item.domain,
      ...(Array.isArray(item.skills) ? item.skills : [])
    ];

    return searchable.some(value => normalise(value).includes(q));
  }

  function filterInternships(list, filters = {}) {
    const query = normalise(filters.query);
    const domain = normalise(filters.domain || 'all');
    const mode = normalise(filters.mode || 'all');

    return list.filter(item => {
      const matchesSearch = matchesQuery(item, query);
      const matchesDomain =
        domain === 'all' || normalise(item.domain) === domain;
      const matchesMode =
        mode === 'all' || normalise(item.mode) === mode;

      return matchesSearch && matchesDomain && matchesMode;
    });
  }

  function uniqueValues(list, key) {
    return [...new Set(
      list
        .map(item => String(item[key] ?? '').trim())
        .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));
  }

  function countLabel(n) {
    const count = Math.max(0, Number(n) || 0);
    return `${count} ${count === 1 ? 'internship' : 'internships'}`;
  }

  const api = {
    normalise,
    matchesQuery,
    filterInternships,
    uniqueValues,
    countLabel
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.Board = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
