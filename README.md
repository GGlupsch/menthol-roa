# Menthol in Motion — ROA poster companion

This is a static, mobile-friendly website accompanying the UZH Physical Chemistry Laboratory II poster **Raman Optical Activity of Menthol: Experimental and Computational Spectra**.

## What visitors can do

- Rotate and zoom an interactive 3D model of each of the three dominant calculated (−)-menthol conformers.
- Switch conformers without changing the viewing orientation (the cyclohexane frameworks have been aligned numerically).
- Select and animate **all 87 harmonic normal modes** for each conformer, or jump to the mode nearest a specified Raman shift.
- Change the *illustrative* vibration amplitude, display displacement arrows, and switch between ball-and-stick and stick models.
- Explore a Raman-activity stick map of the individual conformer and inspect the selected experimental/calculated poster spectra.
- Use the site on a mobile phone after scanning a QR code.

All website files are static HTML/CSS/JavaScript and work on GitHub Pages without a backend. The site has its own interactive Canvas-based molecule renderer, so it remains usable when the external 3Dmol.js library cannot load. When online, the site additionally attempts to use a pinned 3Dmol.js 2.5.5 WebGL viewer for higher-quality molecular graphics.

## Open locally

Unzip the archive and open `index.html` in a modern browser. The built-in renderer, frequency controls, images and data should work without a web server or network access. For the optional 3Dmol.js WebGL renderer, an internet connection is needed.

## Publish on GitHub Pages

1. Create a new GitHub repository, for example `menthol-roa` (a public repository is simplest for a publicly accessible QR link).
2. Upload **the contents of this folder**, including `index.html`, `app.js`, `fallback3d.js`, `styles.css`, the `data/` and `assets/` directories, and `.nojekyll`, into the repository root. Do not upload only the ZIP file.
3. In the repository, choose **Settings → Pages → Build and deployment → Deploy from a branch**. Select branch `main`, folder `/ (root)`, and save.
4. GitHub will display the published page URL, typically `https://YOUR-USERNAME.github.io/menthol-roa/` (the exact address depends on the repository name and username).
5. Check the published page on a desktop browser and phone: rotate the model, choose conformers, play a vibration, use the frequency search and expand the spectrum image.
6. **Only then** generate a QR code using the actual live URL and insert it into the reserved poster space.

No web address or QR image is pre-filled because the final GitHub Pages URL is not known yet.

## Scientific dataset and transformation

The data were generated from the following Gaussian 16 outputs originally supplied in the ROA project archive:

| Display | Source Gaussian output | Six-conformer Gibbs population |
|:--|:--|--:|
| A (180°) | `MENTHOL_OH_180.LOG` | 45.5% |
| B (−60°) | `MENTHOL_OH_M60.LOG` | 36.4% |
| C (+60°) | `MENTHOL_OH_P60.LOG` | 14.5% |

All three are 31-atom menthol structures with 87 harmonic vibrational normal modes (3N − 6).

1. From each `.LOG`, extract the last Gaussian **Standard orientation** molecular geometry and all 87 frequency blocks, including the 31-atom Cartesian displacement vectors.
2. Reflect original (+)-menthol geometry using `(x,y,z) → (x,y,−z)` to obtain the corresponding (−)-menthol enantiomer.
3. Apply a **proper rigid-body rotation and translation** from a Kabsch fit of the six cyclohexane ring carbons to the 180° conformer, using the identical rotation on the normal-mode displacement vectors. This does not change bond distances, frequencies or the calculated relative conformation.
4. Centre on the common ring reference. Check the exported positions numerically against the previously generated Avogadro SDF/XYZ geometry files; maximum coordinate difference is below 10⁻⁸ Å.
5. Normalize each mode's vectors by its maximum atomic displacement **only for display**, so the amplitude slider controls the maximum visual displacement in Å. This is an intentionally exaggerated, illustrative vibration, not the physical oscillation amplitude.
6. The displayed *scaled* Raman shift is the Gaussian harmonic wavenumber multiplied by **0.98**; the harmonic frequency is shown separately. This factor does not affect the displacement vectors.

The calculated ROA spectrum on the poster is a weighted **six-conformer** ensemble. The website displays only the **three dominant** conformers (96.4% total); the page's interactive frequency map is an **individual-conformer** harmonic-mode plot, not a replacement for the simulated six-conformer ROA spectrum. Source logs are **not** bundled with the website, only derived coordinate, bond, mode and vibrational-frequency data.

All structures derive from gas-phase Gaussian calculations and do not explicitly model the methanol solvent. Individual modes are not claimed to correspond one-to-one to the numbered experimental ROA peaks.

**Publication note:** Since the original Gaussian calculations were shared by a lab partner, confirm that sharing their derived structures and modes on a publicly accessible website is acceptable before publishing.

## Project layout

- `index.html` — website content and layout
- `styles.css` — responsive visual styling
- `app.js` — controls, selection logic, 3Dmol.js integration and interactive frequency map
- `fallback3d.js` — built-in standalone interactive molecular renderer
- `data/conformers.js` — embedded source geometry and normal modes (also works when opened via `file://`)
- `data/conformers.json` — same data in portable JSON format
- `data/A_180.sdf`, `data/B_M60.sdf`, `data/C_P60.sdf` — static reflected and aligned structures
- `assets/conf_[A-C].png` — previously rendered conformer pictures
- `assets/fig05_comparison.png` — revised Figure 05 from the poster
- `.nojekyll` — disables Jekyll processing on GitHub Pages

## Browser and data checks

The site was tested at desktop 1440 px and mobile 390 px browser widths, with switching conformers, selecting normal modes, frequency lookup, and play/pause controls. Its built-in 3D canvas renderer was tested directly; the external 3Dmol.js path could not be exercised in an internet-restricted testing environment, so it remains an optional enhancement with automatic canvas fallback.

3Dmol.js is a project of the University of Pittsburgh and available under the BSD-style open-source license. The linked release is `3dmol@2.5.5`.

- Project: https://3dmol.csb.pitt.edu/
- API documentation: https://3dmol.csb.pitt.edu/doc/
- Source and license: https://github.com/3dmol/3Dmol.js
