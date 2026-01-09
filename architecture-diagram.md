# Architecture Diagram

The following diagram describes the high-level architecture and extensibility points of the Spelling Practice App for Kids.

![Architecture Diagram](architecture-diagram.png)

- **UI**: Main React component, manages user flow and renders input, test, and result screens.
- **Config**: Handles timer, randomize, pause, and input source options.
- **Pronunciation**: Uses browser SpeechSynthesis API to pronounce words.
- **Timer**: Manages countdown and auto-advance.
- **Results**: Displays score and details, future extension to save to DB.
- **FileInput**: Accepts .txt and (future) .xlsx files for word input.
- **DBService**: Placeholder for future database integration.

To edit the diagram, modify `architecture-diagram.puml` and render with PlantUML.
