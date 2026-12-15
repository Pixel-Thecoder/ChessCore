# Engine Configuration

Every engine registered in ChessCore exposes its supported UCI options directly in the **Engine Manager** panel.

## Core UCI Parameters

1. **Threads**: Start with half of your logical CPU cores during multi-tasking, or up to physical core count for deep overnight analysis.
2. **Hash**: Allocate 256 MB to 2048 MB of RAM depending on available system memory and analysis depth.
3. **MultiPV**: Set to `2` or `3` when comparing candidate moves; keep at `1` for maximum single-line search depth.

## Running Multi-Engine Comparisons

In **Multi-Engine Analysis** mode, ChessCore can run multiple configured UCI engines concurrently on the same board state. Reduce each engine's thread allocation so total active threads do not exceed your CPU core count.
