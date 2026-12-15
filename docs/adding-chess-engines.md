# Adding Chess Engines

ChessCore communicates with external chess engines through the Universal Chess Interface (UCI) protocol over standard input and output streams.

## Registering a UCI Binary

1. Obtain a compatible native UCI engine binary for your operating system and CPU (for example Stockfish AVX2/NEON or another UCI-compatible binary).
2. Open **Engine Manager** inside ChessCore and choose **Add Engine**.
3. Browse to the executable file on disk and let ChessCore run a UCI handshake (`uci` / `uciok`) to verify compatibility.

## Compatibility Guidelines

Engine binaries are platform-specific: a Windows `.exe` binary will not run natively on macOS or Linux without compatibility layers, and x64 AVX2 builds require supporting x86-64 CPUs. Always pick an engine build compiled for your exact OS and instruction set.
