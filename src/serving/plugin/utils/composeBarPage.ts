/**
 * The page holding nothing but the bar, its script at `script`.
 */
export function composeBarPage(script: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="color-scheme" content="light dark">
<title>Protomatic</title>
</head>
<body>
<script src="${script}"></script>
</body>
</html>
`;
}
