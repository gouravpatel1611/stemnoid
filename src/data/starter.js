// Starter content. It is copied into the database the first time the site opens in a browser.
// After that, use the admin dashboard: changes here do not reach a browser that already has its copy.

export const PROJECTS = [
  {
    slug: "day-01-blinking-led", title: "Day-01 Blinking LED", cat: "Arduino Basics", level: "Beginner", mins: 20,
    short: "Build your first Arduino circuit and make an LED blink at a steady interval.",
    intro: "Start your Arduino journey with a simple LED blinking project. You will learn how to configure a digital output pin, control an LED and use timing functions.",
    learn: ["Understand Arduino digital output pins.", "Learn pinMode() and digitalWrite().", "Control the timing of an LED using delay()."],
    parts: [["Arduino Uno", 1, "Controls the circuit"], ["LED", 1, "Visual output"], ["220Ω resistor", 1, "Limits LED current"], ["Breadboard", 1, "Build the circuit"], ["Jumper wires", 2, "Make connections"]],
    art: ["led", ["D13", "GND"]],
    tables: [{ heads: ["Arduino Uno", "LED"], rows: [["D13", "Anode (+)"], ["GND", "Cathode (-)"]], notes: ["Connect through a 220Ω resistor.", "Connect the LED cathode to ground."] }],
    theory: [["What is an LED?", ["An LED is a light-emitting diode. It has two terminals: an anode (positive) and a cathode (negative). The polarity matters when connecting it to a DC circuit.", "A resistor limits current and helps protect the LED and the circuit."]]],
    warn: "Do not connect an external LED directly to a power pin without suitable current limiting.",
    code: `const int ledPin = 13;

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  digitalWrite(ledPin, HIGH);
  delay(1000);

  digitalWrite(ledPin, LOW);
  delay(1000);
}`,
    explain: ["const int ledPin = 13 stores the output pin number.", "setup() runs once after the board starts. pinMode(ledPin, OUTPUT) configures the pin as an output.", "loop() repeats continuously. digitalWrite() switches the output HIGH or LOW.", "delay(1000) pauses the program for one second. The value is in milliseconds."],
    steps: [["Prepare the components", "Keep the Arduino Uno, LED, resistor, breadboard and jumper wires ready."], ["Connect the LED", "Connect the LED anode to D13 through a suitable resistor and connect the cathode to GND."], ["Open Arduino IDE", "Create a new sketch and paste the blinking LED code."], ["Upload and test", "Select the correct board and port, upload the sketch and observe the LED."]],
    help: [["LED does not turn on", "Check the LED polarity, resistor, breadboard connections and selected pin."], ["LED stays on", "Confirm that the correct sketch was uploaded and that the LED is connected to the intended output."], ["Can I change the blinking speed?", "Yes. Change the delay values to adjust the on and off time."], ["Can I use another digital pin?", "Yes. Change ledPin in the sketch and move the wire to the same pin."]]
  },
  {
    slug: "button-controlled-led", title: "Button Controlled LED", cat: "Inputs & Outputs", level: "Beginner", mins: 30,
    short: "Use a push button as an input to control an LED output.",
    intro: "In this project, a push button acts as a digital input. Arduino reads the button state and changes the LED output accordingly.",
    learn: ["Understand digital input and output.", "Learn how INPUT_PULLUP works.", "Read a button state using digitalRead()."],
    parts: [["Arduino Uno", 1, "Reads the button and controls the LED"], ["Push button", 1, "User input"], ["LED", 1, "Visual output"], ["220Ω resistor", 1, "Limits LED current"], ["Breadboard", 1, "Circuit connections"], ["Jumper wires", 1, "Make connections"]],
    art: ["button", ["D2", "GND"]],
    tables: [{ heads: ["Arduino Uno", "Push button"], rows: [["D2", "Leg 1"], ["GND", "Leg 2"]], notes: ["Connect the button between D2 and GND.", ""] }, { heads: ["Arduino Uno", "LED"], rows: [["D13", "Anode (+)"], ["GND", "Cathode (-)"]], notes: ["Connect through a 220Ω resistor.", "Connect to ground."] }],
    theory: [["How INPUT_PULLUP works", ["Arduino Uno can enable an internal pull-up resistor on a digital input. This helps keep the input at a known HIGH state when the button is not pressed.", "With INPUT_PULLUP, pressing the button connects the input to GND. Therefore, LOW means pressed and HIGH means released."]]],
    warn: "Do not reverse the button logic: with INPUT_PULLUP, a pressed button reads LOW.",
    code: `const int buttonPin = 2;
const int ledPin = 13;

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);
  pinMode(ledPin, OUTPUT);
}

void loop() {
  digitalWrite(ledPin, digitalRead(buttonPin) == LOW);
}`,
    explain: ["buttonPin is configured as INPUT_PULLUP.", "digitalRead(buttonPin) reads the current button state.", "The comparison == LOW becomes true when the button is pressed."],
    steps: [["Place the button", "Place the push button across the breadboard centre gap if using a standard four-pin button."], ["Connect the input", "Wire the button between D2 and GND. The sketch uses the internal pull-up resistor."], ["Connect the LED", "Connect the LED to D13 through a suitable resistor and return it to GND."], ["Upload and test", "Upload the sketch and press the button to change the LED state."]],
    help: [["LED logic appears reversed", "Remember that INPUT_PULLUP reads LOW when the button is pressed."], ["Button does not respond", "Check that the button bridges the correct breadboard rows and connects D2 to GND when pressed."], ["Do I need an external pull-up resistor?", "Not for this sketch, because INPUT_PULLUP enables the internal pull-up resistor."], ["Can I use another input pin?", "Yes. Change buttonPin in the sketch and move the button connection to that pin."]]
  },
  {
    slug: "ultrasonic-distance-meter", title: "Ultrasonic Distance Meter", cat: "Sensors", level: "Intermediate", mins: 45,
    short: "Measure distance with an ultrasonic sensor and read the result in Serial Monitor.",
    intro: "The HC-SR04 sensor sends an ultrasonic pulse and measures the time taken for its echo to return. Arduino uses this time to estimate the distance to an object.",
    learn: ["Understand trigger and echo pins.", "Measure pulse duration with pulseIn().", "Convert pulse duration into distance."],
    parts: [["Arduino Uno", 1, "Processes sensor readings"], ["HC-SR04 sensor", 1, "Measures distance"], ["Jumper wires", 4, "Connects the sensor"], ["USB cable", 1, "Power and serial communication"]],
    art: ["sonar", ["5V", "D9", "D10", "GND"]],
    tables: [{ heads: ["Arduino Uno", "HC-SR04 sensor"], rows: [["5V", "VCC"], ["D9", "TRIG"], ["D10", "ECHO"], ["GND", "GND"]], notes: ["Sensor power supply for a typical HC-SR04 module.", "Sends the trigger pulse.", "Reads the echo pulse; this direct connection is for a 5V Arduino Uno.", "Common ground."] }],
    theory: [["How ultrasonic distance measurement works", ["The trigger pin sends a short pulse to start a measurement. The sensor then emits an ultrasonic burst and raises the echo signal for a duration related to the round-trip travel time.", "The program estimates distance by multiplying the duration by the speed of sound and dividing by two, because the sound travels to the object and back."]]],
    warn: "Readings can be affected by soft, angled or very small objects and by the sensor’s usable range.",
    code: `const int trigPin = 9;
const int echoPin = 10;

void setup() {
  Serial.begin(9600);
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
}

void loop() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);

  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  long duration = pulseIn(echoPin, HIGH, 30000);

  if (duration == 0) {
    Serial.println("No echo detected");
  } else {
    float distance = duration * 0.0343 / 2;
    Serial.print("Distance: ");
    Serial.print(distance);
    Serial.println(" cm");
  }

  delay(250);
}`,
    explain: ["TRIG sends a brief pulse to start measurement.", "pulseIn() measures how long ECHO remains HIGH.", "The expression duration * 0.0343 / 2 estimates distance in centimetres.", "Serial Monitor should be set to 9600 baud."],
    steps: [["Connect power", "Connect VCC to 5V and GND to GND on the Arduino Uno."], ["Connect signal pins", "Connect TRIG to D9 and ECHO to D10."], ["Upload the sketch", "Paste the code and upload it to the Arduino Uno."], ["Open Serial Monitor", "Set the baud rate to 9600 and place an object in front of the sensor."]],
    help: [["Serial Monitor shows “No echo detected” or inconsistent values", "Check the TRIG and ECHO wiring, baud rate and sensor power."], ["Distance is unstable", "Keep the target in front of the sensor, avoid angled surfaces and test within the sensor range."], ["Which baud rate should I use?", "Use 9600 baud to match Serial.begin(9600)."], ["Can this measure every type of object?", "No. Material, angle, size and distance can affect echo quality."]]
  },
  {
    slug: "traffic-light-controller", title: "Traffic Light Controller", cat: "Arduino Basics", level: "Beginner", mins: 35,
    short: "Create a three-LED traffic signal sequence and learn timing logic.",
    intro: "Build a miniature traffic-light sequence using red, yellow and green LEDs. This project demonstrates digital outputs and timed sequences.",
    learn: ["Control several output pins.", "Build a repeating sequence.", "Understand delays and sequence timing."],
    parts: [["Arduino Uno", 1, "Runs the signal sequence"], ["Red LED", 1, "Stop signal"], ["Yellow LED", 1, "Transition signal"], ["Green LED", 1, "Go signal"], ["220Ω resistor", 3, "Limit LED current"], ["Breadboard", 1, "Circuit connections"], ["Jumper wires", 1, "Make connections"]],
    art: ["traffic", ["D8", "D9", "D10", "GND"]],
    tables: [{ heads: ["Arduino Uno", "Red LED"], rows: [["D8", "Anode (+)"], ["GND", "Cathode (-)"]], notes: ["Connect through a 220Ω resistor.", "Common ground."] }, { heads: ["Arduino Uno", "Yellow LED"], rows: [["D9", "Anode (+)"], ["GND", "Cathode (-)"]], notes: ["Connect through a 220Ω resistor.", "Common ground."] }, { heads: ["Arduino Uno", "Green LED"], rows: [["D10", "Anode (+)"], ["GND", "Cathode (-)"]], notes: ["Connect through a 220Ω resistor.", "Common ground."] }],
    theory: [["Traffic signal sequence", ["A basic demonstration can turn on green, then yellow, then red. Each LED represents a different signal state."]]],
    warn: "This is a classroom model only. Real traffic control systems require additional safety engineering.",
    code: `const int red = 8;
const int yellow = 9;
const int green = 10;

void setup() {
  pinMode(red, OUTPUT);
  pinMode(yellow, OUTPUT);
  pinMode(green, OUTPUT);
}

void loop() {
  digitalWrite(green, HIGH);
  delay(3000);
  digitalWrite(green, LOW);

  digitalWrite(yellow, HIGH);
  delay(1000);
  digitalWrite(yellow, LOW);

  digitalWrite(red, HIGH);
  delay(3000);
  digitalWrite(red, LOW);
}`,
    explain: ["Each LED uses a separate digital output.", "The program turns off each LED before moving to the next state.", "The delay values set how long each signal remains on."],
    steps: [["Arrange the LEDs", "Place red, yellow and green LEDs on the breadboard."], ["Wire each output", "Connect the LED anodes through individual resistors to D8, D9 and D10."], ["Connect ground", "Connect all LED cathodes to GND."], ["Upload the sequence", "Upload the code and observe the repeating signal pattern."]],
    help: [["One colour does not light", "Check that LED polarity and pin numbers match the sketch."], ["More than one LED stays on", "Check the code sequence and confirm that the wiring matches the intended output pins."], ["Can I change the signal duration?", "Yes. Change the delay values in milliseconds."], ["Is this suitable for real traffic lights?", "No. This is an educational model and not a safety-rated traffic controller."]]
  },
  {
    slug: "servo-motor-control", title: "Servo Motor Control", cat: "Motors", level: "Intermediate", mins: 40,
    short: "Control a small servo motor using the Arduino Servo library.",
    intro: "A hobby servo moves its output shaft toward a requested angle. In this example, the Servo library commands a typical positional servo to move between three angles.",
    learn: ["Understand servo signal, power and ground.", "Use the Servo library.", "Command different target angles."],
    parts: [["Arduino Uno", 1, "Sends the control signal"], ["SG90 servo", 1, "Moves to commanded angles"], ["Jumper wires", 3, "Connect power and signal"], ["Suitable 5V supply", 1, "Powers the servo without overloading the Arduino"]],
    art: ["servo", ["D9", "GND", "5V"]],
    tables: [{ heads: ["Arduino Uno", "SG90 servo"], rows: [["D9", "Signal"], ["GND", "Ground"], ["5V supply", "Power"]], notes: ["Usually orange or yellow on common SG90 leads.", "Common ground between servo supply and Arduino.", "Check servo current requirements; avoid overloading the Arduino 5V pin."] }],
    theory: [["Servo power and signal", ["A typical SG90 has three leads: signal, power and ground. Wire colours vary by manufacturer, so verify the labels or datasheet for your specific servo.", "A servo may draw more current than the Arduino board can safely supply. For reliable operation, use an appropriate regulated supply and connect its ground to Arduino GND."]]],
    warn: "Disconnect power before changing wiring. Confirm the servo voltage and current requirements before powering it.",
    code: `#include <Servo.h>

Servo myServo;

void setup() {
  myServo.attach(9);
}

void loop() {
  myServo.write(0);
  delay(1000);

  myServo.write(90);
  delay(1000);

  myServo.write(180);
  delay(1000);
}`,
    explain: ["Servo.h provides the Servo library.", "attach(9) assigns the control signal to pin 9.", "write(0), write(90) and write(180) request different angles for a typical positional servo."],
    steps: [["Identify the servo leads", "Identify signal, power and ground from the servo documentation."], ["Connect the signal", "Connect the signal lead to D9."], ["Connect power safely", "Use a suitable supply for the servo and share ground with the Arduino."], ["Upload and observe", "Upload the sketch and observe the servo move between target angles."]],
    help: [["Servo jitters or resets the Arduino", "Check power supply capacity, wiring and common ground. Use a suitable separate supply if required."], ["Servo does not move", "Check the signal pin, power polarity and that the Servo library is available."], ["Can I use a different pin?", "The control signal can usually be attached to another supported digital pin by changing the attach() argument."], ["Can every servo rotate through 180 degrees?", "No. Travel range varies by model; do not force the mechanism past its limits."]]
  },
  {
    slug: "smart-plant-watering", title: "Smart Plant Watering", cat: "Sensors & Automation", level: "Intermediate", mins: 60,
    short: "Read soil moisture and control a low-voltage pump using a relay module.",
    intro: "This classroom automation project reads a soil-moisture sensor and uses a relay module to control a low-voltage pump when the soil reading crosses a chosen threshold.",
    learn: ["Read an analog sensor using analogRead().", "Set a threshold for an automated response.", "Understand relay modules and external loads."],
    parts: [["Arduino Uno", 1, "Reads the sensor and controls the relay input"], ["Soil moisture sensor", 1, "Measures a moisture-related signal"], ["Relay module", 1, "Switches a compatible pump circuit"], ["Low-voltage pump", 1, "Moves water"], ["Suitable external power supply", 1, "Powers the pump according to its rating"]],
    art: ["plant", ["A0", "D7"]],
    tables: [{ heads: ["Arduino Uno", "Soil moisture sensor"], rows: [["A0", "AO"], ["5V", "VCC"], ["GND", "GND"]], notes: ["Read the sensor output.", "Follow the sensor module voltage specification.", "Common ground."] }, { heads: ["Arduino Uno", "Relay module"], rows: [["D7", "IN"]], notes: ["Confirm the relay trigger logic, and power the module as its instructions say. The pump runs from its own supply through the relay contacts, never from an Arduino pin."] }],
    theory: [["Understanding soil moisture readings", ["The sensor produces a reading related to the moisture in the soil. The actual values depend on the sensor type, soil composition and calibration.", "A threshold is only a starting point. Test the sensor in your own soil before relying on automatic watering."]], ["Relay and pump safety", ["The relay module is an interface between the Arduino control signal and a separate load circuit. The pump must use a power supply appropriate for its voltage and current rating.", "Relay modules can be active LOW or active HIGH. Confirm the module trigger logic before using the example code."]]],
    warn: "Keep water away from exposed electronics and use a low-voltage pump. Do not connect mains voltage to a breadboard or exposed classroom circuit.",
    code: `const int soilPin = A0;
const int relayPin = 7;
const int threshold = 550;

// Example assumes an active-LOW relay module.
const int RELAY_ON = LOW;
const int RELAY_OFF = HIGH;

void setup() {
  Serial.begin(9600);
  pinMode(relayPin, OUTPUT);
  digitalWrite(relayPin, RELAY_OFF);
}

void loop() {
  int moisture = analogRead(soilPin);

  // Example logic: larger reading means drier soil.
  // Calibrate this direction for your specific sensor.
  if (moisture > threshold) {
    digitalWrite(relayPin, RELAY_ON);
  } else {
    digitalWrite(relayPin, RELAY_OFF);
  }

  Serial.println(moisture);
  delay(1000);
}`,
    explain: ["analogRead(A0) reads the sensor value.", "threshold is a starting value that must be calibrated for the specific sensor.", "Relay trigger logic differs by module. The example assumes an active-LOW relay input."],
    steps: [["Connect the sensor", "Connect sensor power, ground and analog output according to its documentation."], ["Connect the relay input", "Connect the compatible relay module input to D7 and share ground if required by the module."], ["Connect the pump supply", "Use a separate correctly rated low-voltage supply and wire the pump through the relay contacts as specified by the manufacturer."], ["Calibrate and test", "Read sensor values in Serial Monitor and adjust the threshold before testing the pump."]],
    help: [["Pump remains on or off", "Verify active-LOW versus active-HIGH relay logic, threshold direction, sensor calibration and pump supply."], ["Sensor readings jump around", "Check the sensor connections, keep wiring secure and test readings in the actual soil."], ["Is 550 a universal moisture threshold?", "No. It is only an example value. Calibrate the threshold for your sensor and soil."], ["Can I power the pump from an Arduino pin?", "No. Use a suitable driver or relay interface and a power supply rated for the pump."]]
  }
];

// Starter component library: name, then its pins (empty when there is nothing to wire).
const range = (p, a, b) => Array.from({ length: b - a + 1 }, (_, i) => p + (a + i));
export const COMPONENTS = [
  ["Arduino Uno", [...range("D", 0, 13), ...range("A", 0, 5), "5V", "3.3V", "GND", "VIN", "RESET"]],
  ["Arduino Nano", [...range("D", 0, 13), ...range("A", 0, 7), "5V", "3.3V", "GND", "VIN", "RESET"]],
  ["LED", ["Anode (+)", "Cathode (-)"]], ["Red LED", ["Anode (+)", "Cathode (-)"]], ["Yellow LED", ["Anode (+)", "Cathode (-)"]], ["Green LED", ["Anode (+)", "Cathode (-)"]],
  ["RGB LED", ["Red", "Green", "Blue", "Common"]],
  ["220Ω resistor", ["Leg 1", "Leg 2"]], ["10kΩ resistor", ["Leg 1", "Leg 2"]],
  ["Push button", ["Leg 1", "Leg 2"]], ["Potentiometer", ["Left leg", "Wiper", "Right leg"]], ["LDR (light sensor)", ["Leg 1", "Leg 2"]],
  ["Buzzer", ["Positive (+)", "Negative (-)"]],
  ["HC-SR04 sensor", ["VCC", "TRIG", "ECHO", "GND"]], ["DHT11 module", ["VCC", "DATA", "GND"]], ["PIR motion sensor", ["VCC", "OUT", "GND"]],
  ["IR obstacle sensor", ["VCC", "GND", "OUT"]], ["Soil moisture sensor", ["VCC", "GND", "AO", "DO"]],
  ["SG90 servo", ["Signal", "Power", "Ground"]], ["DC motor", ["Terminal 1", "Terminal 2"]],
  ["L298N motor driver", ["IN1", "IN2", "IN3", "IN4", "ENA", "ENB", "OUT1", "OUT2", "OUT3", "OUT4", "12V", "GND", "5V"]],
  ["Relay module", ["VCC", "GND", "IN", "COM", "NO", "NC"]], ["Low-voltage pump", ["Positive (+)", "Negative (-)"]],
  ["LCD 16x2 with I2C", ["GND", "VCC", "SDA", "SCL"]], ["HC-05 Bluetooth module", ["STATE", "RXD", "TXD", "GND", "VCC", "EN"]],
  ["Breadboard", []], ["Jumper wires", []], ["USB cable", []], ["Suitable 5V supply", ["5V", "GND"]], ["Suitable external power supply", ["Positive (+)", "Negative (-)"]]
];
