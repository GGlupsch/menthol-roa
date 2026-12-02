# Menthol — conformers and normal modes

Companion to the Physical Chemistry Laboratory II poster *Raman Optical Activity of Menthol: Experimental and Computational Spectra* (University of Zurich).

Open `index.html` in a modern browser, or visit https://gglupsch.github.io/menthol-roa/. The viewer is self-contained: no server, external scripts, libraries or data downloads are needed. GitHub Pages serves `index.html` from `main` / `(root)`.

## Calculation and visualisation

Gaussian 16, B3LYP/6-31G(2d,2p), 532 nm, gas phase. Six independent calculations; 87 harmonic modes each. Gibbs populations at 298 K and frequency scaling factor 0.98. All OH angles are **initial source labels**, not optimized dihedral angles or signed angles recalculated after reflection.

| Conformer | Initial OH | Population (%) | Original enantiomer | (−) SDF | (+) SDF |
|---|---:|---:|---|---|---|
| A | 180° | 45.5 | + | `A_180.sdf` | `A_180_plus.sdf` |
| B | −60° | 36.4 | + | `B_M60.sdf` | `B_M60_plus.sdf` |
| C | +60° | 14.5 | + | `C_P60.sdf` | `C_P60_plus.sdf` |
| D | 240° | 2.1 | − | `D_240.sdf` | `D_240_plus.sdf` |
| E | 0° | 1.2 | − | `E_000.sdf` | `E_000_plus.sdf` |
| F | 120° | 0.3 | − | `F_120.sdf` | `F_120_plus.sdf` |

The six geometries are aligned by the cyclohexane ring; the reference data represent (−)-menthol. Reflection of z in this common frame generates (+)-menthol, including reflection of the displacement vectors and reversal of the calculated ROA sign. Frequencies, Raman intensities and Gibbs populations are unchanged. The SDFs contain the aligned equilibrium structures, explicit hydrogens and stereochemistry; the six unsuffixed SDF files represent (−)-menthol to preserve the earlier repository naming convention. The six `_plus.sdf` files contain their mirror geometries. These are twelve viewable structures, not twelve independent calculations.

## Repository files

- `index.html`: complete standalone website, including the data and poster comparison figure.
- `conformers.json`: exact six-conformer reference dataset embedded in the HTML, with all 522 normal modes.
- `conformers.js`: the same dataset as a JavaScript assignment (`window.MENTHOL_DATA`), for standalone reuse; not loaded by the website.
- `*.sdf`: aligned 3D molecular structures for both enantiomers.
- `provenance.json`: original Gaussian filenames, SHA-256 hashes of the six supplied logs, enantiomer and file mapping. The original logs are not included; retain them privately as primary calculation records.
- `fig05_comparison.png`: fixed poster figure comparing measured (−)-menthol with the six-conformer weighted calculation. It is also embedded in the HTML and does not change when the enantiomer selector is switched.
- `.nojekyll`, `robots.txt`: static-site deployment files.

### JSON fields

The top-level object has keys A–F. Each conformer has `letter`, `gaussian`, `original` (the original calculation's handedness), `initialOH`, `population` (percent), `atoms` (element symbols in original Gaussian order), `coordinates` (Å, aligned reference geometry), `bonds` (pairs of zero-based atom indices), and `modes`. Each mode has `index` (one-based), `harmonic` and `scaled` (cm⁻¹), `ir` (Gaussian IR intensity, km/mol), `raman` (Gaussian Raman1, K), `roa` (Gaussian ROA1 divided by 10⁴, K, sign for (−)-menthol), and `disp` (dimensionless Cartesian vectors normalized to unit maximum atomic displacement for each mode). The plotted ROA1 × 10⁴ restores the printed Gaussian convention; these are individual mode intensities, not the broadened ensemble comparison. The displayed vibration amplitude and playback speed are illustrative. The SDF coordinate rounding is 4 decimal places; JSON retains the website precision.

### Updating the repository

The site does not require any of the separate data files at runtime. Upload the contents of this archive into the existing repository root, overwriting files of the same name. Legacy `app.js`, `fallback3d.js`, `styles.css`, and `conf_A.png`, `conf_B.png`, `conf_C.png` (or their old `assets/` and `data/` copies) are unused by the new standalone HTML and can be removed. Keep this README and the current data files together with the HTML. The old multi-file frontend is superseded; the current `conformers.js` is not intended for it.

The derived data originate from the six Gaussian logs and the experimental poster comparison. Confirm permission to distribute the calculation data and figure publicly before publishing.
