<p align="center">
  <img src="public/cover.jpeg" width="600" alt="Word Search">
</p>

# Word Search

[![build](https://github.com/remarkablegames/word-search/actions/workflows/build.yml/badge.svg)](https://github.com/remarkablegames/word-search/actions/workflows/build.yml)
[![test](https://github.com/remarkablegames/word-search/actions/workflows/test.yml/badge.svg)](https://github.com/remarkablegames/word-search/actions/workflows/test.yml)
[![codecov](https://codecov.io/gh/remarkablegames/word-search/graph/badge.svg?token=Cn3VxfbcYf)](https://codecov.io/gh/remarkablegames/word-search)

🔎 Search the letter grid for every hidden word. Words can run across, down, or diagonally. Find them all to win!

Play in your browser:

- [Wavedash](https://wavedash.com/games/word-searches)
- [itch.io](https://remarkablegames.itch.io/word-search)
- [remarkablegames](https://remarkablegames.org/word-search/)

Or download for desktop:

- [Windows](https://github.com/remarkablegames/word-search/releases/latest/download/windows.zip)
- [macOS](https://github.com/remarkablegames/word-search/releases/latest/download/macos.zip)
- [Linux](https://github.com/remarkablegames/word-search/releases/latest/download/linux.zip)

Read the [blog post](https://remarkablegames.org/posts/word-search/).

## How to Play

- Choose **Easy**, **Normal**, or **Hard**
- Select the first and last letter of a hidden word
- Words can run across, down, or diagonally
- After selecting the first letter, hover over another letter, drag across the grid, or use the arrow keys to preview the chain before selecting the last letter
  - Use the arrow keys to move around the grid and <kbd>Enter</kbd> or <kbd>Space</kbd> to select letters
  - Press <kbd>Escape</kbd> to cancel a selection
- Found words are checked off the list, and the puzzle is complete when every word is found

## Features

- Three difficulties:
  - **Easy**: 8×8 grid, 6 words, across and down only
  - **Normal**: 10×10 grid, 8 words, all eight directions
  - **Hard**: 12×12 grid, 10 words, all eight directions
- One 285-word pool of 3–8 letter words shared by every difficulty
- Live chain previews for hover, drag, and keyboard selections
- Found words highlighted in the grid and checked off the list
- A completion timer that shows upon finish
- Responsive layout with dark mode support
- Mouse, touch, and keyboard controls
- Synthesized sound effects

## Credits

- Sound effects from [websfx](https://github.com/remarkablemark/websfx)

## Prerequisites

[nvm](https://github.com/nvm-sh/nvm#installing-and-updating):

```sh
brew install nvm
```

## Install

Clone the repository:

```sh
git clone https://github.com/remarkablegames/word-search.git
cd word-search
```

Install the dependencies:

```sh
npm install
```

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the game in development mode.

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) to view it in the browser.

The page will reload if you make edits.

You will also see any errors in the console.

### `npm run build`

Builds the game for production to the `dist` folder.

It correctly bundles in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.

Your game is ready to be deployed!

### `npm run lint`

Checks the code quality.

### `npm run lint:tsc`

Checks for type errors.

### `npm test`

Runs the tests.

## License

[MIT](LICENSE)
