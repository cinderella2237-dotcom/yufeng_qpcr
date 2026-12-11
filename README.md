# qPCR Relative Expression Analysis

## [Open the qPCR Platform](https://cinderella2237-dotcom.github.io/yufeng_qpcr/)

A bilingual English/Chinese static, browser-based tool for calculating relative gene expression using the comparative Ct (2^-ΔΔCt) method. It supports one experiment or three independent experiments, adjustable technical replicate counts, reversible Ct range filtering, CSV/TSV import, CSV export, and GraphPad Prism-ready tables. Example values are fictional.

## Use

Open `index.html` in a modern browser. English is the default. Use the selector in the top right to switch between English and Simplified Chinese at any time. Changing the language preserves your input, group and gene names, selected control, filter, active experiment and results. CSV column names and direction labels stay in English in either language. No installation or server is required. Select the experiment mode and target count, then enter each group's reference gene followed by target genes; separate technical replicate Ct values with spaces. In three-experiment mode, enter each experiment separately. Choose a control, optionally apply a Ct filter, and calculate. Copy a gene's table into a Prism Column table or download the results CSV.

For bulk import, use the four-column UTF-8 CSV/TSV format `Group,Type,Gene,Ct`. Each group begins with a `Reference` row followed by `Target` rows with a blank Group cell. The Chinese labels for reference and target shown in the Chinese input template also work in either language. The header row is optional. Quote Ct fields containing commas.

```csv
Group,Type,Gene,Ct
control,Reference,GAPDH,24 24.1 23.9
,Target,GeneA,26 26.1 25.9
,Target,GeneB,27 27.1 26.9
```

Each group is one sample or pooled sample and its matched reference; wells are technical replicates, not independent biological samples. In three-experiment mode the group names, target genes and reference genes must match across experiments. Names are case-sensitive. The selected control applies to all three.

## Calculation and limitations

For each group and target, technical Ct values are averaged separately for the target and its matching reference. ΔCt = mean target Ct − mean reference Ct. In single mode, ΔΔCt = group ΔCt − control ΔCt. In three-experiment mode, the common baseline is the arithmetic mean of the three control ΔCt values for the same target/reference pair; each experimental ΔCt, including each control, is normalized to that baseline. Relative expression is 2^-ΔΔCt. The geometric mean of the three control values is 1, although individual control values may differ. The summary reports geometric mean expression and sample SD of ΔΔCt.

This common baseline does not correct experiment or plate effects; its SD can include those effects. It is not equivalent to normalizing each experiment to its own control. Direction is descriptive and does not establish statistical significance. The 2^-ΔΔCt method assumes similar target and reference amplification efficiencies close to 100%. Validate efficiency and reference stability; review amplification, melt curves and negative controls separately. Ct alone cannot verify these conditions. Undetermined values must not be replaced by zero. A Ct range such as 20–30 is not a universal quality standard; the optional filter preserves and reports excluded values.

Research and educational use only; not validated for clinical diagnosis.

## Privacy

Calculations and file imports occur in the browser. No application server or analytics are included. Data are held in memory and lost on refresh; export before leaving. A result CSV contains experimental data. Example data are synthetic.

## Publish with GitHub Pages

1. Create a GitHub repository and upload the files in this folder to its root, including `index.html`, `app.js`, `i18n.js`, `style.css`, and `.nojekyll`.
2. In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select your default branch and `/ (root)`, and save.
3. Open the Pages URL provided in Settings after deployment. The site uses relative asset paths and works for both project and user Pages sites.

No repository URL, account, build step, credentials, or bundled backend is required. Publishing the repository makes its source and Pages site visible according to the repository and Pages settings. Never commit private experimental data.

## Development and checks

Run `node test.cjs` with Node.js. The tests cover the initial state, example data, shared reference calculation, common control baseline, range filtering, GraphPad matrix, and group synchronization. Test with representative data in the target browser and verify interpretation against your laboratory's validated workflow.

For optional browser checks, install Chrome or Edge and run the commands below from the project directory. Set `BROWSER_PATH` to use a specific Chromium executable. The checks cover language switching, preservation of user labels and results, Chinese CSV input, import errors, and small-screen layouts. The website itself has no package dependencies.

```sh
npm install --no-save --no-package-lock playwright-core
node bilingual-test.cjs
```

## License

See [LICENSE](LICENSE). GraphPad Prism is a trademark of its owner; this project is independent and is not affiliated with or endorsed by GraphPad. No specific qPCR reagent is required.

The project is distributed under the GNU Affero General Public License, version 3 only (AGPL-3.0-only). The visual framing was inspired by the referenced BCA Protein Quantification Bilingual project, copyright 2026 Cinderella_yufeng, distributed under AGPL-3.0-only.
