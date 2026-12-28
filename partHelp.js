// Original explanations grouped by operating principle. Page links use PDF page numbers.
const partHelp={}
function explain(ids,text,book,page){
 for(const id of ids.split(' '))partHelp[id]={text,book,page}
}
function basic(ids,text,page){explain(ids,text,'SC300 (new)',page)}
function pro(ids,text){explain(ids,text,'SC500',4)}
basic('W1 W2 W3 W4 W5 W6 W7','Every snap on this strip is electrically connected. Use a single snap to raise a connection by one layer, or a longer strip to join several points.',5)
basic('JR JB','Both ends of a jumper are connected inside the insulated wire. Crossing over another wire makes no connection. Tap the two snaps you want to join.',5)
basic('B1','Two cells in series provide about 3 V. Current can flow when a path runs from + through a load and back to −. A wire directly across the pack creates a short circuit.',5)
basic('M1','Current through coils creates a magnetic field that turns the shaft. Reversing the supply reverses the spin. Attach the fan to see how a load changes the speed.',5)
basic('Fan','The blades push air as the motor turns. The fan adds a mechanical load but has no electrical terminals. Drop it on M1.',5)
basic('C1 C2 C3 C4 C5','A capacitor stores charge. Current flows as it charges or discharges, then falls toward zero on a steady DC supply. With the same resistor, a larger capacitance gives a longer delay. Observe any + marking.',6)
basic('L1 L2','Current heats a thin filament until it glows. Either direction works. Compare the lamp rating with the voltage across it to understand why it looks dim or bright.',6)
basic('Q1','A PNP transistor lets a small base current control a larger current from emitter to collector. Pulling the base below the emitter through a resistor turns it on.',6)
basic('Q2','An NPN transistor lets a small base current control a larger current from collector to emitter. Raise the base above the emitter through a resistor to turn it on.',6)
basic('Q4','Light controls the current through this transistor. More light lets more current pass. Move the Light slider to simulate covering or uncovering the sensor.',6)
basic('A1','Radio waves induce a tiny alternating voltage in this coil. Pair it with CV to select a narrow band of frequencies for an AM receiver.',6)
basic('SP','A changing current moves a coil and speaker cone back and forth. This vibration creates sound. A steady current gives a click at the transition rather than a continuous tone.',7)
basic('S1','Sliding the switch closes or opens a conducting path. It stays in the selected position until you slide it again. Try it in series with a lamp.',7)
basic('S2','Pressing joins the contacts. Releasing separates them again. Use it when a circuit should run only while the button is held.',7)
basic('R1 R2 R3 R4 R5','A resistor limits current. Divide the voltage across it by its resistance in ohms to get current in amperes. For the same voltage, a larger resistance gives less current.',7)
basic('RV','The moving contact divides a resistive track into two sections. Use both ends and the middle contact as a voltage divider, or the middle and one end as an adjustable resistor.',7)
basic('D8','A tiny circuit inside this LED changes the mix of colored light automatically while it has power. The + end must be at the higher voltage.',7)
basic('U2','Different combinations of powered control inputs choose different alarm patterns. The OUT pin carries the changing signal to a speaker. Check the return connection if it stays silent.',8)
basic('U4','The power amplifier takes a weak sound signal at its input and uses battery power to drive a speaker at its output. It needs both supply connections as well as an input signal.',8)
basic('U5','This amplifier boosts weak radio-frequency signals from a tuned antenna circuit. In an AM receiver it helps recover the audio signal for a separate speaker amplifier.',8)
pro('FM','An internal receiver selects an FM station and sends audio to OUT. Connect the power and return terminals and route OUT through an amplifier. Scan searches for another station and reset returns to the start of the band. The emulator uses simulated stations.')
pro('M2','The needle shows current through the meter. Insert it in series with the load so current enters + and leaves −. Start on the 1 A range and use 10 mA for small currents. A backward reading means the leads are reversed.')
pro('U6','The microphone converts sound to a signal at the two MIC terminals. The SC-500 module stores up to five seconds of audio. RC starts recording and PLAY sends the stored sound to OUT. Connect OUT to the playback circuit as shown in project 308.')
pro('S3','The coil acts as an electromagnet. At rest COM connects to NC. When enough current flows through the coil, COM switches to NO. The coil and the switched circuit are electrically separate. See project 341.')
pro('T1','Changing current in one winding induces voltage in the other. The B winding has more turns than A, so driving A with AC produces a higher voltage across B. CT reaches the midpoint of B. Steady DC produces no sustained output. Try project 347.')
pro('D3','The diode conducts mainly from anode to cathode. Reverse it and it blocks ordinary current. For this silicon diode the forward drop is roughly 0.7 V. This lets a circuit pass just one half of an alternating signal.')
pro('D7','Seven light bars and a decimal point share a common positive terminal. Connect the common terminal to + and provide a return path for each segment you want lit. A, B and C together form 7.')
pro('Q3','A short gate pulse can turn on the path from anode to cathode. Unlike an ordinary transistor, this switch stays on after the pulse ends until the current drops below its holding level.')
explain('U1','The music chip generates a stored sequence of tones. The trigger starts playback, and the hold connection can keep it playing. The output needs a sound-producing component.')
explain('U3','This sound generator responds to changes at its control inputs. Try different button combinations to change the effect sent to the speaker.')
explain('RP','The resistance falls as light increases. In a voltage divider this changes the output voltage, so the circuit can react to shadows. Try moving the Light slider.')
explain('CV','Turning the control varies the capacitance. Together with A1 it changes the frequency the receiver selects. Scan slowly to find a simulated station.')
explain('WC','A piezoelectric disc bends when the voltage changes, producing a high sound. It also works in reverse. Tapping the disc produces a short electrical signal.')
explain('X1','Sound moves a diaphragm and changes a small electrical signal. A microphone circuit supplies bias and usually amplifies the signal before recording or playing it.')
explain('D1 D2 D4 D5 D6 D9','This light-emitting diode glows when enough current passes from + to −. If it stays dark, check the polarity and the voltage across it. Different colors need different forward voltages.')
explain('B2 B7','Light falling on the solar panel supplies electrical energy. The available output depends on illumination and on the load. Reduce Light to see what happens in shade.')
explain('M3','Current in a coil magnetizes its iron core. Removing the current greatly reduces the attraction. Reversing the current swaps the magnetic poles.','SC750',4)
explain('S4','Movement briefly brings the contacts together. A vibration can therefore trigger a circuit even after the initial movement has stopped. Tap to simulate contact.','SC750',4)
explain('PY1','The springs hold the two leads of an inserted part. The socket alone leaves a gap. The simulator lets you try different resistance values.','SC750',4)
explain('B1B B3 B3B B5 B9 B10 B11','The holder connects cells to supply DC power at its snaps. The cell voltages add when connected in series. Check the + and − markings before connecting a load.')
explain('B4','A rechargeable cell stores energy chemically and releases it as electric current. The simulator represents the supply voltage without modeling the full charge cycle.')
explain('B6','The adapter supplies DC instead of batteries. Its selector changes the voltage delivered to the circuit. Check the voltage required by the project.')
explain('X3','This module brings power from a USB supply to the snaps. It supplies DC power without transferring USB data.')
explain('C7 C8',partHelp.C3.text)
explain('F1','Too much current heats and opens the fuse, breaking the circuit. Find the cause of the overload before replacing the fuse.')
explain('L4',partHelp.L1.text)
explain('D10 D10A D10B D10C D10D','Two light emitters face opposite electrical directions. Current one way lights red, while current the other way lights yellow. Reverse the connections to compare.')
explain('D11','An internal oscillator repeatedly turns the LED on and off while it receives steady power. No external timing switch is required.')
explain('D12',partHelp.D8.text)
explain('D14','This LED emits infrared light, which human eyes cannot see. A suitable detector can sense it. The on-screen glow is an indicator.')
explain('M4 M7 M8 M9 M10 M12 GM DM','Current in the motor windings produces rotation. The shaft drives an attached mechanism. Gearing can trade speed for turning force. The preview models the electrical load and rotation.')
explain('M5 M6','Choose the range before measuring. Voltage is measured across a component and current in series with it. The range slider selects low current, voltage or high current from left to right.')
explain('S5 S6 S8','The common contact connects to one of two paths at a time. Change the setting to disconnect the first path and connect the other.')
explain('S7','Tilting the module moves an internal contact, changing whether current can flow. Tap to simulate changing its orientation.')
explain('S9','A nearby magnet moves the metal contacts inside the reed switch. Tap to simulate bringing the magnet near or taking it away.')
explain('Q5','Infrared light changes the current through the sensor. Try varying the Light setting to simulate a stronger or weaker infrared beam.')
explain('RV2 RV3 RV4',partHelp.RV.text)
explain('SP2 SP3',partHelp.SP.text)
explain('Horn','Applying power makes the horn produce a warning sound. A switch in series controls when the sound is heard.')
explain('V1 V2 3DSNAP','This connector carries electricity between parts mounted at different angles. In the flat editor it acts as a conducting link.')
explain(Object.keys(leads).join(' '),partHelp.JR.text)
explain('T2','The clock uses a repeating electrical timing signal to count time. The preview represents its electrical load.')

explain('BRBlue BRRed BRYellow',partHelp.D1.text)
explain('U7','The detector watches for changes in infrared energy as a warm object moves through its field of view. Its output can trigger a light or alarm. Tap to simulate movement.')
explain('U8','Control signals select which way current passes through the left and right motors. Reversing one motor changes the direction of travel.')
explain('U9','The recording section stores a sound and the playback controls send audio to the speaker connections. The simulator uses a test tone in place of recorded speech.')
explain('U15','A NOT gate reverses one logic level. With power connected, a low input A gives a high output Q and a high input gives a low output.')
for(const [id,rule] of Object.entries({U16:'both inputs are high',U17:'at least one input is high',U18:'at least one input is low',U19:'both inputs are low',U20:'the two inputs differ'})){
 explain(id,'Connect + and − to power the gate. Output Q goes high when '+rule+'. Try changing A and B independently to see the result.')
}
explain('U21 U29 U31 U33','A programmable controller reads inputs and sets outputs according to stored instructions. A high output supplies a voltage relative to −. In this preview, use the output buttons to set pin levels manually. Firmware does not run here.')
explain('U22','The color organ responds to an audio signal by changing colored lights. The color inputs let a circuit control the light channels. The preview uses a simulated input.')
explain('U23','An oscillator switches the output on and off repeatedly. Connect an indicator to the output and vary the setting to change the flash rate.')
explain('U24','The receiver detects pulses of infrared light from a compatible remote and changes its electrical output. Tap to simulate receiving a signal.')
explain('U26','The keyboard selects an oscillator frequency when a key is pressed. Connect the sound output to the project’s speaker circuit. Tap to simulate a key and vary the setting to change pitch.')
explain('U27 U34','A microphone supplies a voice signal that the circuit processes to change how it sounds during playback. This preview uses an adjustable tone instead of processing your voice.')
explain('U28','An echo circuit delays a copy of the input sound and combines it with the original. Feeding some output back creates repeats. The preview uses a tone to indicate operation.')
explain('U30','Lights between reflective surfaces create repeated images that appear to stretch into the distance. The optical depth is a physical effect.')
explain('U32','A trigger starts a preset sound pattern. Route the electrical output to a sound circuit to hear it. The preview indicates playback with a simulated signal.')
explain('U35','A sensor signal registers a goal. The reset input starts the score over. Tap to simulate a goal input in the editor.')
explain('U35S','A conductive drawing provides a resistance between the probes. Changing the path changes the sound. The preview uses an adjustable tone.')
explain('AF','A motor drives a fan that pushes air upward. The moving air can lift a light ball when the upward force balances its weight.')
explain('CI73','The interface connects a circuit to a computer so software can display changing electrical signals. This preview represents the input load without connecting to a computer.')
explain('COM','A magnetic needle aligns with the surrounding magnetic field. A nearby current-carrying coil can turn the needle. The compass itself needs no wired power.')
explain('DL','A control signal switches a motor that operates the disc launching mechanism. The preview models activation without simulating flying discs.')
explain('EC EZ','Copper and zinc electrodes in an electrolyte form a simple cell. Chemical reactions create a voltage between the two metals. The simulator approximates their contribution.')
explain('FM2','The receiver selects a station and produces an audio signal at OUT. Tap to simulate reception and adjust the setting to change the test tone.')
explain('JA','The jack brings left and right audio channels to separate snaps. Both share a common return. The preview simulates a signal without accessing a connected player.')
explain('RB RB2','The chassis has separate left and right drives. Powering both moves the rover straight, while driving them differently makes it turn. The editor models the electrical loads.')
explain('RX1 RX2','The receiver turns transmitted commands into drive signals for each side of the rover. Use TX1 to try different directions in the simulator.')
explain('TX1','The transmitter sends a direction command over a radio link. In the editor, choose a direction with the slider and tap to send it to the simulated receiver.')
explain('X2','This mechanical roller supports the moving assembly and lets it roll. It does not conduct current through the circuit.')
explain('PYQ PYU8','The socket exposes the leads of an inserted device as individual connections. An empty socket does not join those leads. The preview represents the empty socket.')
for(const id of ['D2','X1','CV','WC'])Object.assign(partHelp[id],{book:'SC300',page:4})

for(const id of ['D1','RP','U1','U3'])Object.assign(partHelp[id],{book:'SC100R',page:5})
partHelp.D7.page=12
partHelp.Q3.page=5

function infoButton(id){
 return `<button type="button" class="partInfo" data-about="${id}" title="How ${id} works" aria-label="About ${id} · ${K[id].name}" aria-haspopup="dialog">i</button>`
}
function showPartHelp(id){
 const {text,book,page}=partHelp[id]
 $('aboutTitle').textContent=id+' · '+K[id].name
 $('aboutArt').innerHTML=preview(id)
 $('aboutText').textContent=text
 const code=book||(kits[kitId]?.stock[id]?kitId:Object.keys(kits).find(k=>kits[k].stock[id]))
 const link=$('aboutSource')
 link.hidden=!code
 if(code){
  link.href=kits[code].url+(page?'#page='+page:'')
  link.textContent=code+' manual · PDF'+(page?' p. '+page:'')+' ↗'
 }else link.removeAttribute('href')
 $('aboutPart').showModal()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-about]')
 if(!button)return
 e.stopPropagation()
 showPartHelp(button.dataset.about)
},true)

