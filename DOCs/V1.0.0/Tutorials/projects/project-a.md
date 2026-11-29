# Project A: command-line score helper

Skip this if you already know how to write a small command-line script.

## Goal and prerequisites

Make a tiny tool that adds two scores. You need ValtCommand 1.0.0 and `valtc` installed. This `.vlt` program is source code; ValtCommand 1.0.0 has no packaging tool, so it cannot be bundled as a standalone executable. The person running it must have `valtc` installed.

## Example

Save as `score.vlt`:

```vlt
SET first<int> = 12
SET second<int> = 8
SET total<int> = GET first + GET second
CALL println value<str>:CALL format text<str>:"Combined score: {score}" score<int>:GET total END END
```

Expected output:

```text
Combined score: 20
```

Run `valtc --file score.vlt`. To change the inputs, edit the two initial values. The script uses typed variables, `GET` to read them, and `format` with a named `{score}` placeholder.

## Common mistakes

- Run the command from the folder containing `score.vlt`, or pass its full path.
- Use `GET` before variable names in expressions.
- Keep the argument name `score` aligned with the placeholder `{score}`.

## Going deeper (optional)

[Built-in functions reference](../../Language-references/built-in-functions.md)
