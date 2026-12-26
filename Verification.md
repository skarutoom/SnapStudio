# Snap Studio verification

Run `node build.cjs` to rebuild the offline HTML. Run `node test.cjs` and `node advanced.cjs` with Playwright available to Node and Google Chrome installed. The latter uses Chrome's fake media device and does not access a physical microphone.

## Manual checks in Chrome

These are circuit simulations checked against the expected behavior in the manuals. No kit was connected. The layouts reproduce the electrical connections and may combine wires or omit height spacers. Earlier saves using the old schematic module terminals may need rewiring.

| Project | Test and observed result |
|---|---|
| 17 | S1 powers the U2 alarm and switching it off removes the speaker signal. |
| 19 | S2 triggers U3 and cycles through eight effect states. |
| 74 | U1 lights D1 initially, times out in darkness, and responds to increased RP illumination. |
| 242 | Set CV to 23% for a simulated 962 kHz signal. Detuning or removing A1 silences it. |
| 307 | R resets to 88 MHz. T selects simulated stations and stops at 108 MHz. Moving RV toward ground reduces speaker level. |
| 308 and 312 | S1 controls recording. The five-second limit, stop, playback, and three effect slots were tested. Project 312 also captured and played a synthetic browser microphone buffer. |
| 343 | The relay alternates the primary current. Peak rectified magnitude was 6.64 mA. |
| 344 | Using the center tap reduced the peak to 3.83 mA. |
| 345 | D3 increased the peak to 7.32 mA. |
| 346 | R3 reduced the peak to 1.98 mA. |

## Model limits

The simulated station list is local. No broadcast signal is received. U1–U6 use behavioral models with original synthesized sounds. U4 uses a representative audio-frequency gain network. T1 uses a three-section coupled inductance model with estimated parameters, 8 ms integration steps and an idealized switching relay. The indicated peaks are not calibrated mechanical meter readings. The manual's qualitative comparisons were used to tune and test the model. Do not rely on the emulator for electrical safety.

## References

[Projects 1–101](https://concordlibrary.org/uploads/library-of-things/SnapCircuitsManual20240116.pdf), [Projects 102–305](https://www.pololu.com/file/0J173/SnapCircuitProjects102-305.pdf), [Projects 306–511](https://www.elenco.com/wp-content/uploads/2017/10/SC-500_REV-D-3.pdf).
Run `node editor.cjs` to test two-click jumper placement, continuity during movement, cancellation, rotation and saved off-grid positions. Physical observations belong in Bench-validation.csv. Analog needle readings and simulated peak currents use different measurement methods and should be recorded separately.

## Component audit

The gallery in Parts.png shows the 50 palette entries. Thumbnails are scaled to fit. On the board, terminals are spaced in multiples of the grid pitch. The references are the classic manuals linked above, particularly their parts lists, terminal illustrations and troubleshooting sections. Colors and body contours are illustrative. No physical dimensions were measured.

Run `node audit.cjs` in addition to the three tests above. It checks all four orientations against expected terminal positions, including U2 control order and both S3 common snaps. It compares drawn snap centers with the electrical positions, checks resistor and capacitor values, and exercises the additional projects below. The fan uses a mechanical anchor only. Jumper positions are variable. The tests use the same browser build as the standalone app.

| Family | Footprint and checks |
|---|---|
| B1, S1, S2, L1, L2 | Two pitches between terminals. Both battery snaps on one side. #1 switches L1. #328 uses a momentary trigger and a six-volt lamp. |
| W1–W7, JR, JB | One through seven connected snaps. The two flexible leads have independently positioned ends. Continuity and movement tested through the editor. |
| D1, D2, D3, D7 | #7 and #8 test LED polarity. #102 lights both LEDs. #329 lights D, E and F. Each segment and DP was tested separately in four rotations. #345 uses D3. |
| M1 and fan | #2 spins up and coasts. #5 adds series loading. #11 and #12 release the reversed fan with different simulated launch speeds. Height and speed are illustrative. |
| R1–R5, RV, RP | 100 Ω through 100 kΩ, 50 kΩ adjustable divider with center wiper, simulated illumination from dark to about 1 kΩ. #74 tests the optical hold input. |
| C1–C5, CV | 0.02, 0.1, 10, 100 and 470 µF respectively. CV spans 40–220 pF. Radio tuning is a behavioral approximation. |
| SP, WC, X1 | Speaker responds to signals and DC changes. Tap WC in #75 after the timer expires. In #109 raise X1 Sound to model blowing on the microphone and extinguish L2. X1 spans approximately 1–10 kΩ. |
| Q1, Q2, Q3 | #109 tests the PNP/NPN pair. #328 tests SCR triggering, holding after S2 releases, and reset when S1 opens. |
| M2, T1, S3 | M2 positive terminal on the right, selectable 10 mA and 1 A scales. #341 switches between D1 and D2. #343–346 check the transformer and center tap. |
| U1–U6, FM, A1 | Manual layouts and behavior checks as described above. Radio stations and sounds are synthesized. This does not model broadcast propagation, exact RF tuning, original IC recordings, or real acoustic response. |

All 24 numbered presets were loaded, checked for grid bounds and inventory, and solved in Chrome. No physical measurements, stacking heights, component tolerances, operating temperatures or real-world clearances were verified. The software does not certify a physical build.
