# Troubleshooting

## Engine Fails to Start or Respond

If an added engine immediately exits or fails the UCI check, verify that the binary matches your CPU architecture (for example, AVX2 vs. standard x64 or ARM64) and has execute permissions on macOS or Linux.

```bash
./stockfish
uci
quit
```

## Reporting Issues

When reporting a bug on GitHub Issues, include:

- Your operating system and architecture.
- The ChessCore release tag.
- The engine binary version (if engine-related).
- Clear steps to reproduce the behavior.
