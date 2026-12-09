# The One-Sentence Debugging Rule

A make.fun bounty entry. The program (`main.ts`) writes one debugging rule
to `/output/entry.txt` — a single sentence, under 200 characters.

> Never trust a success return: after every write, assert the side effect —
> the row count, the file, the queued message — or a silent failure will eat
> your whole day.

The trap: a call reports success while changing nothing. The move: assert
the side effect you expected, right where the write happened, instead of
debugging three layers up where its absence finally surfaces.

## Run

```sh
node main.ts
```

Writes the rule to `/output/entry.txt` (or `./output/entry.txt` when
`/output` is not writable), after validating length (1–200 characters),
single-sentence shape, and that the rule names both its trap and its move.
