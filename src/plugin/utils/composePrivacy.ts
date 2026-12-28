/**
 * Has the layer's script find on its own element the storage keys to leave out,
 * as a page loading it by hand names them.
 */
export function composePrivacy(privateStorage: readonly string[]): string {
  const attribute = JSON.stringify(JSON.stringify(privateStorage));

  return privateStorage.length > 0
    ? `document.currentScript.dataset.privateStorage = ${attribute};\n`
    : "";
}
