export function wrapTables(md) {
  const defaultTableOpen = md.renderer.rules.table_open;
  const defaultTableClose = md.renderer.rules.table_close;
  md.renderer.rules.table_open = (tokens, idx, options, env, self) => {
    const opened = defaultTableOpen
      ? defaultTableOpen(tokens, idx, options, env, self)
      : self.renderToken(tokens, idx, options);
    return `<div class="table-wrap">${opened}`;
  };
  md.renderer.rules.table_close = (tokens, idx, options, env, self) => {
    const closed = defaultTableClose
      ? defaultTableClose(tokens, idx, options, env, self)
      : self.renderToken(tokens, idx, options);
    return `${closed}</div>`;
  };
}
