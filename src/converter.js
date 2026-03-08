import { rawHandler, serialize, createBlock } from '@wordpress/blocks';
import { registerCoreBlocks } from '@wordpress/block-library';

let initialized = false;

export function initBlocks() {
  if (initialized) return;
  registerCoreBlocks();
  initialized = true;
}

function wrapInFullWidthGroup(innerMarkup) {
  return (
    `<!-- wp:group {"align":"full"} -->\n` +
    `<div class="wp-block-group alignfull">\n` +
    innerMarkup +
    `\n</div>\n` +
    `<!-- /wp:group -->`
  );
}

export function htmlToGutenberg(html, { fullWidth = true } = {}) {
  if (!initialized) {
    initBlocks();
  }
  const blocks = rawHandler({ HTML: html });
  const markup = serialize(blocks);
  return fullWidth ? wrapInFullWidthGroup(markup) : markup;
}

export function htmlToBlocks(html) {
  if (!initialized) {
    initBlocks();
  }
  return rawHandler({ HTML: html });
}
