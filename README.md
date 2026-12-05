# UTD Trends

_Easy access to all the information you need to plan your schedule_

[![Commitizen friendly](https://img.shields.io/badge/commitizen-friendly-brightgreen.svg)](http://commitizen.github.io/cz-cli/)

## About

### Overview

UTD Trends offers students and faculty an accessible and easily digestible means
of viewing the data stored in the Nebula API and on Rate My Professors. Providing
data visualization tools so that students can view agregated data and make more
informed decisions on their coursework.

### Features

- Multiple Sources
  - Find grade distributions and Rate My Professors scores for any given class.
- Aggregate
  - Powerful query abilities that aggregate grade and Rate My Professors data across several years to give you a more wholistic view.
- Compare
  - See data for multiple courses, professors, and categories on a single graph without switching tabs.

## Contributing

Contributions are welcome!

This project uses the MIT License.

### Process

To get started, see the [contribution guide](./CONTRIBUTING.md). It'll tell you
everything you need to know.

Once you're ready to make some changes, see the
[issues](https://github.com/UTDNebula/utd-trends/issues) for the repository.

If you want to brainstorm, share ideas or ask questions, start a discussion in
our [Discord](https://discord.utdnebula.com/) section.

### Set-up

This project requires a working [Node.js](https://nodejs.org/en/) and NPM
installation. To start, clone the repository, and then run `npm run dev` to launch
a local development server at [`localhost:3000`](http://localhost:3000) by default.

```bash
git clone https://github.com/UTDNebula/utd-trends.git --recurse-submodules
cd utd-trends
npm install
npm run dev
```

> [!NOTE]
> If you already cloned the repository but don't have the `src/nebula-library` folder, run the following command:
>
> ```bash
> git submodule update --init --recursive
> ```

### Nebula Library

When working in the `src/nebula-library` folder, you are working in a shared component library that is part of a nested Git repository.

To contribute to this folder, see the [Nebula Library documentation](./src/nebula-library/docs/Contributing.md)

### Documentation

Available at [utdnebula.github.io/utd-trends](https://utdnebula.github.io/utd-trends/)

This project utilizes [React Styleguidist](https://github.com/styleguidist/react-styleguidist)
to generate component documentation and provide a isolated development environment
with hot-reloading support. View the doumentation for the develop branch at
[utdnebula.github.io/utd-trends](https://utdnebula.github.io/utd-trends/) or run
`npm run docs` to launch a local development server at
[`localhost:6060`](http://localhost:6060).

### Contact

This project is maintained by Nebula Labs. If you have
any questions about this project or Nebula Labs, see the [discord server](https://discord.utdnebula.com/)
