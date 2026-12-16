/* =====================================================================
   ALL TEXT ON THE SITE LIVES IN THIS FILE.

   - Edit text between the quotes / backticks. Simple HTML like <b>, <i>, <br>, <a href=""> works.
   - Anything written as [TODO: ...] shows up highlighted yellow. Replace them all before sharing.
   - Order of PROJECTS = order of cards on the home page. Add  hidden: true  to park a project.

   A project page is a free list of `sections` (no fixed template: use whatever tells the story).
   Each section can have:
     h:       heading
     text:    paragraph (use <br><br> for a paragraph break)
     media:   ["hero.mp4"] or ["a.png", "b.png"] (side by side). Files live in assets/<id>/.
     cols:    how many media per row (default: all in one row)
     narrow:  true to show a single figure smaller
     caption: small grey line under the media
     code:    { file: "algo.py", lang: "python", src: `...code...` }
   Missing files are skipped on the live site and shown as grey boxes on your own computer.
   ===================================================================== */

const PROFILE = {
  name: "Ryan Edric Nashota",
  fullName: "Ryan Edric Nashota",
  role: "", // optional second line of the headline, e.g. "a Robotics Engineer"
  intro: [
    "I'm an M.Sc. student in Robotics, Systems &amp; Control at ETH Zurich. My main interests are reinforcement learning, computer vision and motion planning, and I love building real robots.",
    "I'm looking for a Summer 2027 internship, so feel free to scroll down and see my past work.",
  ],
  email: "rnashota@student.ethz.ch",
  linkedin: "https://www.linkedin.com/in/ryan-edric-nashota/",
  github: "", // e.g. "https://github.com/yourname" (leave empty to hide)
  resume: "", // left empty on purpose: you send the resume yourself
};

const PROJECTS = [
  /* ================================================================== */
  {
    id: "vision",
    title: "Reliable Indoor Localization",
    year: "2026",
    tag: "Computer vision · ETH VAMR",
    links: [],
    intro: "Outside, GPS tells your phone where it is. Walk into a building and that is gone, yet a robot or AR glasses need to know their position within a few centimeters. For our vision course project, we built a localizer that finds a phone in a room it has seen before. And when it isn't sure, it says so instead of guessing.",
    sections: [
      {
        h: "Confidently Wrong",
        text: "Being lost is fine. Being lost while 98% sure that you're not is how a robot drives into a wall. In the example below, the normal localizer is 4.4 m off and 98% confident. Ours is also wrong here, but it knows it and reports 0%. That is what we wanted, a localizer that is honest.",
        media: ["confident.png"],
        caption: "Top view of a simulated room. The star is the true position and the cross is what each localizer reported.",
      },
      {
        h: "How It Finds Itself",
        text: "The map is a 3D scene graph, basically a list of the objects in the room and where they are. Then you give it a short video. An image model called DINOv2 looks at every small patch of the picture and asks which object of the map this could be.<br><br>After that comes a particle filter, which is a fancy name for guessing a lot. It throws thousands of guesses into the room, like maybe I'm here and looking that way, and scores each one by how well it fits what the camera sees. Bad guesses disappear, good ones get copied, and after a few frames they gather around one spot. The tighter they gather, the more confident the answer.",
        media: ["idea_pipeline.svg"],
        caption: "The first version of our localizer. Orange is the part we added.",
      },
      {
        h: "Our First Idea",
        text: "Here is the problem. The map itself was built by a moving camera that drifts. If the camera was half a meter off while it passed the table, then the two chairs next to it are half a meter off too. A normal localizer sees three objects that agree and gets very confident, even though it is really one mistake counted three times.<br><br>So we modeled that objects seen together are wrong together. The localizer tries a few versions of the map, each with the objects shifted a bit differently, and only gets confident if the answer holds in all of them. It is also very compact. For a map of 201 elements we store 1,081 numbers instead of 323,610.",
        media: ["scene_graph.png"],
        caption: "Building the scene graph of a room with Hydra. Each colored dot is an object.",
      },
      {
        h: "Then We Tried Real Rooms",
        text: "In simulation it looked promising. Then we tested it on 209 real rooms it had never seen, and it made 52 mistakes where the plain map made 48. So no real improvement, and a bit painful after all that math.<br><br>But looking at the failures taught us much more than a good number would have. Map drift wasn't the main problem. Blank walls were! The matcher had to pick some object for every patch of the image, so a piece of white wall became a cabinet. Once we let walls be walls, correct poses on one set of validation rooms went from 79 to 98 out of 150.",
      },
      {
        h: "Snapping to the Room",
        text: "The next big step came from depth. Once you have a rough guess of where you are, you can take the depth image and slide it until it clicks onto the 3D model of the room, like two puzzle pieces. On a public benchmark this took the typical error from <b>12 cm down to 2 cm</b>. We wrote this part in C++ and it takes about 4 ms per frame on a Samsung Galaxy S24+. The first guess still comes from a neural network on a computer.",
        media: ["alignment.svg"],
        caption: "7-Scenes benchmark, measured against its depth-based reference.",
      },
      {
        h: "Learning to Say I Don't Know",
        text: "A perfect fit can still be wrong. Point your phone at a blank wall and the depth fits perfectly, but you could slide along that wall forever and it would still fit. On stairs, every step looks like the one before.<br><br>So we use two judges. One checks if the shape of the room really pins down the position, and the other checks if similar photos of the room agree with each other. Both have to say yes, and either one can veto.<br><br>The combined score is then calibrated on recordings where we know the truth, so it becomes an honest probability. Above 0.90 we use the answer to correct the phone's position. Below that we say I don't know, and the phone keeps relying on its own motion tracking until it sees something better.",
        media: ["confidence_pipeline.svg"],
        caption: "How every single frame is judged. Orange is where the two judges meet.",
      },
      {
        h: "Does It Know When It's Wrong?",
        text: "On 1,000 frames from new recordings it answered about half of them, and only <b>8 of those 501 answers were wrong</b>. We'll happily take the silence on the other half.<br><br>One thing I found fascinating is that the benchmark has two versions of the truth, one from depth and one from photos, and they disagree by a few centimeters. Against the other one, most of our answers miss the 5 cm limit. At this level, even the answer key isn't certain.",
        media: ["abstain.svg"],
        narrow: true,
        caption: "Correct means within 5 cm and 5° of the depth-based reference. This test used the large model on a computer.",
      },
      {
        h: "Trying It at Home",
        text: "Benchmarks are nice, but does it work in a normal room with a normal phone? We taped four printed markers around a room to get the scale right, walked around to build the map, then took every marker down and walked again. On that second walk, the typical error was <b>4.1 cm, about two fingers wide</b>, and 95% of the frames were within 10 cm. Not a single frame got lost.",
        media: ["home.svg"],
        narrow: true,
        caption: "Recorded on the S24+ and evaluated afterwards on a computer, with no retraining for the room.",
      },
      {
        h: "The Very Strict Security Guard",
        text: "Then we ran it live on the phone. The alignment worked well on about three quarters of the frames and took 14.5 ms. And our honest localizer rejected every single one of them!<br><br>It is like a security guard who trained in one office building and now stands in front of an apartment. Nothing looks familiar, so nobody gets in. It is the safe way to fail, but not a very useful one. The geometry carries over to a new room right away, while the confidence has to be calibrated again for a new place and a new camera.<br><br>The good news is that it works live now! A video is coming here very soon.",
      },
    ],
  },
  /* ================================================================== */
  {
    id: "nomadz",
    title: "Humanoid Skills for RoboCup: Video to Robot",
    year: "2026",
    tag: "Robot learning · NomadZ",
    links: [],
    intro: "With NomadZ, ETH's RoboCup humanoid team, I train reinforcement-learning controllers for the Booster K1 humanoid, from walking and kicking to whole-body motions learned from a video of a person, and deploy them on the robot. My latest ones pass the ball to a teammate and stop a pass that comes back.",
    sections: [
      { h: "A Humanoid That Plays Football", text: "", media: ["hero.mp4"], caption: "First hardware demo on the Booster K1." },
      {
        h: "Why Learn It",
        text: "Hand-scripted motions are not viable given the many sources of disturbance in a match. Thus, we used a learned policy for low level control which includes standing, walking, kicking, passing. The trained policy also has to be robust against disturbances but flexible enough to react to and manipulate the ball.",
      },
      {
        h: "From a Video to Robot Motion",
        text: "To teach the robot a new skill, I start from an ordinary video of a person. GVHMR reconstructs their 3D body motion, and GMR retargets it onto the K1's joints, whose proportions and joint limits are nothing like a human's. I then smooth the clip (354 frames, 11.8 s at 30 Hz) and screen it for foot sliding and self-collision before any GPU time goes into training. Below is an example motion that was trained, a tennis serve. Why tennis? Just to show that this is a general process that works for any motion.",
        media: ["tennis_check.mp4", "reference.mp4"],
        cols: 1,
        caption: "Top: the source video next to the 3D human motion reconstructed by GVHMR. Bottom: that motion retargeted onto the K1, a kinematic preview with no physics yet.",
      },
      {
        h: "Teaching a Policy to Follow It",
        text: "A PPO policy in Isaac Lab then learns to reproduce that reference under full physics, inertia, contacts, motor limits and all. The improvement from a quick smoke test (left video) to the fully trained policy (right video) shows how much of the skill is learned rather than copied.",
        media: ["smoke.mp4", "trained.mp4"],
        caption: "Left: smoke test after a few iterations. Right: trained policy after 10,000 iterations tracking the full motion.",
      },
      {
        h: "Kicking with Adversarial Motion Priors",
        text: "For running, dribbling and kicking I combine PPO with Adversarial Motion Priors. A discriminator rewards the robot for moving like human reference clips, so it learns a natural, stable kick instead of an odd motion that only works in simulation. The kicking policy runs on the robot through ROS 2 with vision feedback.",
      },
      {
        h: "Teaching It to Pass",
        text: "Shooting is fun, but football is a team sport. My first idea was to simply reuse the shooting kick for passing. Bad idea! The ball flew off too fast and too scattered for any teammate to stop it. A good pass has to arrive slowly and accurately, 1 to 4 m away, in any direction.<br><br>So I went back to how people do it, with the inside of the foot. I took five human passes from motion capture and retargeted them to the K1, the same way as the tennis serve. With slowed down and mirrored copies, those five passes became 28 clips.",
        media: ["pass_human.mp4"],
        narrow: true,
        caption: "A human inside-foot pass replayed on the K1. No physics and no ball yet.",
      },
      {
        h: "From Copying to Passing",
        text: "First, a policy learns to copy the clips without any ball. Then I fine-tune it with the ball, the target and a small plan of how the foot should meet the ball. The new inputs start at zero weight, so on day one it is still just the copycat, and it slowly learns that the ball matters.",
        media: ["pass_pipeline.svg"],
        caption: "The top row is training. The second row is what happens in the game, and orange is the pass policy itself.",
      },
      {
        h: "Putting It in a Game",
        text: "How hard should it kick? I measured how the ball slows down as it rolls and turned that around to get the right kick speed for each distance. In a real game the ball is also never conveniently at your feet, so our team's walking policy first brings the robot to the right spot. Only when it stands within 5 cm and 5° of where it should be, and stays there for a moment, does my pass policy take over.",
        media: ["pass_walkup.mp4"],
        narrow: true,
        caption: "The teammate is behind the robot, so it walks around the ball first and then passes 1.9 m.",
      },
      {
        h: "Don't Just Trust the Number",
        text: "At one point the success rate went up and I was very happy, until I watched the videos. The robot was crouching with its arms up in the air! It had found a strange but stable pose that happened to score well. I added a reward for staying upright like the human in the clip, it stood up again, and the success rate went up too. Since then I always watch the robot, not just the number.",
      },
      {
        h: "So How Good Is It?",
        text: "I train in Isaac Lab and test in MuJoCo, a simulator the policy has never trained in. From the starting pose, a teammate could reach <b>89.5% of 5,000 passes</b>. With the full walk up, in any direction, it is <b>75% of 4,000 passes</b> without a single fall. Landing the ball softly inside a 0.5 m circle is much harder, and that works 41% of the time with the walk up.<br><br>The walk up is where most of it goes wrong. The walking policy was never taught to stop at an exact spot, so about 17% of the attempts never get close enough to kick.",
        media: ["pass_results.svg"],
        narrow: true,
        caption: "Grey is the shooting kick I started from. Blue is the pass policy.",
      },
      {
        h: "",
        text: "",
        media: ["pass_short.mp4", "pass_behind.mp4", "pass_long.mp4", "pass_soft.mp4"],
        cols: 2,
        caption: "A short pass, a pass to someone behind it, a 3.9 m pass, and one that was too soft and stopped 0.66 m short (bottom right).",
      },
      {
        h: "Keep Your Eyes on the Ball",
        text: "Every coach says it, and it turns out to be true for robots. I looked at 2,160 of my shooting kicks in simulation with the real camera's field of view. When the ball is right in front of the feet, the robot sees it only about a third of the time. And when it didn't see the ball just before contact, the kick was off by 45° instead of 14.5°, so three times worse.<br><br>To be fair, this is a correlation. The kicks where the ball is hidden are also the awkward ones. Still, it made me very curious about robots that decide for themselves where to look.",
        media: ["gaze.svg"],
      },
      {
        h: "Receiving the Pass",
        text: "A pass is only half the story, because someone has to stop it. Here the ball comes from 2 to 6 m away, up to 1.5 m to the side, and the robot only knows about it through its head camera.<br><br>In training, every try starts with a random pass. The simulated camera is made imperfect on purpose, with noise and a 4 m range, and the policy gets the last 10 times it saw the ball so it can work out by itself where the ball is going. It controls all 22 joints, including the head. 70% of the reward is for the job itself, so getting in the way, stopping the ball and staying calm. The other 30% is Adversarial Motion Priors again, so that it moves like someone walking and sidestepping and not like a crab.",
        media: ["receive_pipeline.svg"],
        caption: "How the receiving policy is trained. Orange is the policy.",
      },
      {
        h: "It Took a Few Tries",
        text: "Getting there was quite funny. The first version let the ball roll past and then calmly walked after it. So I added a penalty for missing. The next one stood perfectly in line with the ball, and the ball rolled right between its legs. So I rewarded having a foot on the ball's path and not just the body. Then the legs got jittery, so I made it smoother. Now it receives <b>85% of the passes</b> in about 2.2 s.",
        media: ["receive.mp4"],
        narrow: true,
        caption: "Five passes in a row in MuJoCo.",
      },
      {
        h: "Does It Hold Up?",
        text: "Simulation is always a bit too kind, so I tried to break it by changing the floor, the motors and the contact. It handles most of that well. What hurts is delay. If the motors react 60 ms late, it drops to 70%, which makes sense when you only have a second or two to get your foot in the way.",
        media: ["receive_results.svg"],
        narrow: true,
      },
      {
        h: "What's Next",
        text: "Passing and receiving only live in simulation for now. Next I want to train with random delays so the policies are ready for real motors, make the walk up and the pass one smooth motion, and then do the part I'm most excited about, two robots passing to each other on the real field.",
      },
    ],
  },

  /* ================================================================== */
  {
    id: "teleop",
    title: "Four-Arm Handover: VR Teleoperation & Imitation Learning",
    year: "2026",
    tag: "Robot learning · ETH CVG",
    links: [],
    intro: "At ETH's Computer Vision and Geometry Group, I built a system where two operators wearing Meta Quest 3 headsets each control a bimanual robot station in Isaac Sim and hand objects to each other. I used it to collect 600+ demonstrations and train imitation-learning policies to do the handover on their own.",
    sections: [
      { h: "Teleoperation in Virtual Reality", text: "", media: ["hero.mp4"], caption: "Teleoperating Franka FR3 arms with ORCA dexterous hands in Isaac Sim through the Quest 3." },
      {
        h: "Why VR?",
        text: "The lab originally teleoperated the robots with Project Aria glasses. They track the operator's hands well, but give the operator no depth perception. It is hard to judge how far a cup is from the fingers, thus the grasping action missed, the objects get knocked over, and operators approach from awkward angles to compensate. Each demonstration took a long time to record, and many weren't worth training on (imitation learning copies whatever is in the data, hesitation and odd approach angles included).<br><br>Moving to a Meta Quest 3 in an Isaac Sim digital twin gives operators a stereo 3D view of the scene, so they reach and grasp naturally. Demonstrations became faster to collect and cleaner, which is what made collecting 600+ of them practical.",
      },
      {
        h: "The Task",
        text: "The robots have to perform a handover task. For instance, Station A picks up a teacup, basket or bowl and hands it over above the middle of the table. Station B takes it and places it within 5 cm of a matching goal disk. Objects and goals are randomized every episode. Each station records a scene camera plus both wrist cameras, and every demonstration is exported in LeRobot format.",
        media: ["demo.mp4"],
        caption: "A teleoperated demonstration: success in about 8 s.",
      },
      {
        h: "Training Policies",
        text: "After collecting human demonstrations, I moved on to imitation learning. I trained ACT, Diffusion Policy and SmolVLA on randomized object placements and replayed them in the simulated twin. Policy training is still a work in progress. There are many ways to split the problem, but currently I'm training one policy per station (one policy for two arms). Below is one that worked, a Diffusion Policy that re-plans every 8 steps, which made the first complete policy handover.",
        media: ["act.mp4", "diffusion_replan.mp4"],
        caption: "Left: ACT lifts the bowl 14 cm and passes it toward B, but drops it at about 10 s. Right: Diffusion Policy with re-planning makes the first real handover. B takes the bowl and sets it down 14 cm from its goal.",
      },
      {
        h: "Challenges",
        text: "Even my best policies don't yet place the object correctly, and that's because handover is one of the hardest settings for imitation learning. Four 7-DoF arms with 17-DoF hands give a 96-dimensional action space, and the two stations must agree on <i>when</i> to grasp and release without sharing a controller. The demonstrations are also multimodal, since every operator hands over slightly differently. I also tried large pretrained models, but they don't solve this out of the box either. SmolVLA, below, typically never even touches the object.",
        media: ["smolvla.mp4"],
        narrow: true,
        caption: "SmolVLA, the basket is never touched.",
      },
      {
        h: "What's Next",
        text: "Handover is a hard problem, but that's the fun of engineering, breaking a hard problem down and tackling it systematically.<br><br>I am in the process of implementing DAgger. Policies trained only on clean human demonstrations never see what recovering from a mistake looks like. Once a grasp is slightly off or the object starts to slip, like ACT's dropped bowl, the policy is in states it has never seen, and the robot gets confused. DAgger allows the policy to run, then the operator steps in through the headset whenever it drifts, and those corrections are added to the training data. The policy learns to recover from its own mistakes, not just to copy perfect runs, and the VR setup makes these interventions natural.<br><br>After that, I'll run a controlled study of how the two robots should share information, comparing one centralized policy for all four arms, independent per-station policies, per-station policies that see the partner's joint states, and one shared policy that exploits the stations' symmetry to double the data. I'm also running data-scaling curves (25 to 150 demonstrations), a five-object long-horizon variant, and adding π0.5.",
      },
    ],
  },

  /* ================================================================== */
  {
    id: "bldc",
    title: "Sensor-Error-Tolerant BLDC Motor Control",
    year: "2025–26",
    tag: "Embedded control · 2 IEEE papers",
    cover: "setup.svg",
    links: [
      { label: "GPECOM 2026 paper", url: "https://doi.org/10.1109/GPECOM70462.2026.11578798" },
      { label: "INFOTEH 2026 paper", url: "https://doi.org/10.1109/INFOTEH68759.2026.11477656" },
    ],
    intro: "Cheap brushless motors are everywhere, from e-bikes to robots, and so are their imperfections. In the Electric Power and Energy Systems Group at UBC, I built a controller that lets a low-cost BLDC motor run as if its Hall sensors were perfectly placed: balanced, efficient, and fast in transients. I modeled it in MATLAB/Simulink, wrote the firmware for a TI C2000 microcontroller, and validated it on hardware. The work led to two first-author IEEE papers.",
    sections: [
      { h: "Test Bench", text: "", media: ["setup.svg"], caption: "BLDC motor against a DC dynamometer with variable load, TI DRV8301 inverter board, DAQ and oscilloscope." },
      {
        h: "Hall Misalignment and Large Inductance Reduce Efficiency",
        text: "A Hall-sensor BLDC motor uses three Hall sensors, ideally 120° apart, to know when to switch phases. However, manufacturing tolerances cause these sensors to be misaligned, thus some commutation intervals become irregular (some longer, some shorter). The irregular commutation results in unbalanced phase currents, torque ripple and reduced efficiency.<br><br>Additionally, motors with large stator inductance add a second problem where the current lags the back-EMF, so part of it produces no torque at all (a non-zero d-axis current). Previous work had suggested using an averaging filter to smooth out the intervals but this approach adds a delay that makes the motor stall during fast acceleration.",
        media: ["phase_lag.svg"],
        narrow: true,
        caption: "With large inductance, the fundamental phase current lags the back-EMF by Δφ.",
      },
      {
        h: "A Cheap, Fast and Delay-Free Controller with a LUT",
        text: "The key idea for this controller is that the sensor misalignment is a fixed geometric error, so there is no need to filter it forever. During a short calibration (two to three electrical cycles), the firmware measures it and fills a lookup table with six correction angles and six sector durations. That's only 48 bytes in fixed point. At runtime, every Hall interrupt does a constant-time lookup and schedules the corrected commutation instant, with no filter delay.<br><br>On top of that, a PI controller continuously adjusts the commutation advance angle until the average d-axis current is zero. That is the Maximum Torque Per Ampere (MTPA) condition, where every amp goes into torque.",
        media: ["flowchart.svg"],
        caption: "Firmware: (a) PWM-rate task, (b) Hall interrupt that switches from calibration to LUT runtime, (c) scheduled commutation.",
      },
      {
        h: "Result",
        text: "The controller was validated using a commercial BLDC motor. As seen in the figure below, the commutation distortion (THD of the switching intervals) dropped from <b>13.64% to 5.33%</b>, matching the averaging filter performance (5.13%). This is good news because we are able to achieve similar performance without introducing significant delay. With the Hall correction and MTPA enabled, the average d-axis current converges to zero and the peak phase current drops for the same torque, raising motor efficiency from <b>89% to 93%</b>, cutting energy losses by more than a third, purely in firmware on the same low-cost motor.",
        media: ["thd.svg", "mtpa.svg"],
        caption: "Left: phase currents and harmonics for (a) uncompensated, (b) averaging filter, (c) LUT, (d) LUT with speed filter. Right: enabling MTPA drives the d-axis current to zero.",
      },
      {
        h: "Transient Study",
        text: "In simulation, the LUT was able to provide an instantaneous speed estimate which means we have a delay free controller. However, in the real world there are other disturbances and nonlinearities not captured in a Simulink model, so the LUT needs a light first-order speed filter (alpha filter) to get the instantaneous speed estimate. You can think of the alpha filter as a knob. Too little filtering lets ripple into the commutation timing, and too much brings the delay back.<br><br>In this study we show that by properly tuning α, with α = 0.6, the motor is able to get the best of both worlds. The motor has steady-state performance on par with the averaging filter, and a fast, smooth acceleration where the averaging filter visibly chokes as seen in the picture below.",
        media: ["transient.svg"],
        narrow: true,
        caption: "Speed response to a 10% → 100% duty step. The LUT (α = 0.6) accelerates smoothly. The averaging filter and heavy filtering (α = 0.1) choke.",
      },
    ],
  },

  /* ================================================================== */
  {
    id: "transformer",
    title: "Drive-and-Fly Transformer Robot",
    year: "2025–26",
    tag: "Mechatronics · UBC MECH 423",
    links: [],
    intro: "A robot that drives on four wheels, then folds its wheels up and spins propellers inside them. Inspired by Caltech's M4 Morphobot, it reuses the same four pods for both jobs, making it compact yet versatile. Two of us (me and my twin, Gyan E. Zesiro) designed and built it from scratch, including the airframe, gears, power electronics and a custom flight controller.",
    sections: [
      { h: "Watch It Transform", text: "", media: ["hero.mp4"], caption: "Servos rotate all four rotor-wheel pods 90° between driving and flying." },
      {
        h: "A Robot That Drives and Flies. A Flying Car!?",
        text: "From one radio transmitter the operator can drive with differential steering, switch modes, transform, and spin up the flight motors. The firmware keeps the two powertrains strictly exclusive. In drive mode the propellers are held off, and in fly mode the drive motors are held at neutral.",
        media: ["modes.mp4"],
        caption: "Bench demo of driving, transforming and flight-motor spin-up from the transmitter.",
      },
      {
        h: "Appendage Repurposing",
        text: "Each pod is a ducted propeller whose duct doubles as the wheel rim. Locked flat, it works like a normal wheel, driven through a gear ring by a separate drive motor. Tilted upright though, the same pod is now a rotor!",
        media: ["sketch_modes.jpg", "sketch_mechanism.jpg", "car_annotated.jpg", "drone_annotated.jpg"],
        cols: 2,
        caption: "From napkin sketch to the built robot, with the wheels, driving gears, propellers and servo arms labeled.",
      },
      {
        h: "Rotor-Wheel Pods",
        text: "Each pod houses an EMAX 2812 1100 KV motor with an 8-inch three-blade propeller inside a 3D-printed duct. The duct's outer rim carries the tire tread and a gear ring, and runs on a printed bearing. On the thrust bench, the bare motor and propeller made over 1 kg of thrust. With the duct and tread it dropped to about 850 g per pod, 3.4 kg in total for a 2.5 kg robot.",
        media: ["pod_exploded.jpg", "pod_cad.png"],
        caption: "Pod CAD with the printed bearing, the wheel rim with its gear ring and tread, and the motor cap.",
      },
      {
        h: "The Transformation Mechanism",
        text: "Holding a 0.3 kg pod on a 300 mm arm takes about 9 kg·cm of torque, and driving over bumps doubles the shock load. We used 35 kg·cm servos for a 2× margin so the gears don't strip, geared to the arm through large printed teeth. The arm support is shaped like a 3D-printer tree support, which is far lighter than a truss and still stiff. A full transformation takes about 10 s, half our 20 s target, and the joints showed no slop after repeated cycling.",
        media: ["servo_cad.jpg", "arm_annotated.jpg"],
      },
      {
        h: "A Frame Like a Bridge",
        text: "Carbon fiber delaminated when we cut it, so the frame is waterjet-cut 2 mm aluminum, perforated like a truss bridge to save weight while carrying the servos and two electronics decks. It even has feet, shaped like a penguin's, because like them it yearns to fly.",
        media: ["frame_cad.jpg", "frame_waterjet.jpg"],
      },
      {
        h: "Power Electronics",
        text: "A 6S LiPo (22.2 V) feeds a PM07 power module, which routes high current to a 4-in-1 55 A flight ESC and two 35 A drive ESCs. It also senses pack voltage and current. Buck converters step down to 8.4 V for the servos and 5 V for the logic. Each converter was verified on the bench (5.03 V and 8.38 V) before integration, and firmware battery readings track a multimeter within 0.2 V.",
        media: ["power_module.jpg", "esc_motors.jpg"],
      },
      {
        h: "A Flight Controller Written from Scratch",
        text: "Instead of an off-the-shelf flight controller, the firmware runs on a Teensy built on dRehmFlight. It reads a BNO055 IMU, parses 10 iBUS radio channels with a 100 ms failsafe, and runs an angle PID loop and motor mixer at 400 Hz. Flight motors are driven with OneShot125 pulses for low latency, and a mode state machine switches between differential drive and quadrotor control. A Python telemetry dashboard streams attitude, commands and battery state live.",
        media: ["imu.mp4"],
        caption: "Live IMU attitude streaming to the laptop dashboard as the robot is rotated by hand.",
      },
      {
        h: "Results",
        text: "Ground driving was the most polished mode. The robot held above 0.8 m/s over 15 m straights, turned smoothly with differential drive, and started from standstill without slipping on tile or concrete. Transformation was smooth and repeatable, and the power system held its rails under full motor load without a single brownout.",
        media: ["drive_mode.jpg", "flight_mode.jpg"],
        caption: "Final robot in drive mode (left) and flight mode (right).",
      },
      {
        h: "The Hard Part Is Flying",
        text: "On its first hover attempt the robot lifted off and held briefly, then tilted and crashed. The structure survived largely intact, but the heavy pods far out on the arms give it a much larger moment of inertia than a normal quadcopter, and the PID gains weren't yet tuned for that. Along the way we also burned two 4-in-1 ESCs, one to an underrated 10 V capacitor on a 22 V bus. The path to stable flight is clear. We need to retune the attitude loop for the high inertia (more damping), add fusing and bulk capacitance near each ESC, move the wiring onto a PCB, and lighten the pods.",
        media: ["electronics_bay.jpg"],
        narrow: true,
        caption: "The electronics bay, with the battery, 4-in-1 ESC and power module on top and the Teensy, IMU, receiver and 5 V buck below.",
      },
    ],
  },

  /* ================================================================== */
  {
    id: "subbots",
    title: "AUV Manipulation Systems, UBC Subbots",
    year: "2023–26",
    tag: "Underwater robotics · Team lead",
    links: [{ label: "Technical Design Report", url: "https://robonation.org/app/uploads/sites/4/2025/07/RS25_TDR_Univ-of-British-Columbia-Subbots.pdf" }],
    intro: "As Design Team Lead, I led 12 people building our autonomous underwater robot's torpedoes, soft gripper and droppers, contributing to a top-10 finish at the international RoboSub competition.",
    sections: [
      { h: "The Robot", text: "", media: ["hero.png"] },
      {
        h: "Torpedo Launcher",
        text: "The torpedoes have to leave the hull fast and straight enough to pass through a small target opening underwater. The launcher stores energy in a compressed spring and releases it on command, and I wrote the actuator firmware that fires it. Together with the new gripper and droppers, the manipulation systems take up 30% less space than before and raised our competition task score by 25%.",
        media: ["torpedo.mp4"],
        caption: "A torpedo firing test.",
      },
      {
        h: "Shaping the Torpedo with CFD",
        text: "Underwater, drag decides how far and how straight a torpedo flies. I ran CFD in ANSYS Fluent to see the pressure distribution around the body, which guided the shape of the nose and fins.",
        media: ["torpedo_cfd.png"],
        narrow: true,
        caption: "Static pressure contours around the torpedo body in ANSYS Fluent.",
      },
      {
        h: "A Concept That Didn't Make It",
        text: "Before settling on the spring launcher, I designed a barrel-cam launcher. It worked on paper, but it was simply too big for the space we had in the hull, so we went with the compact design.",
        media: ["barrel_cam.png"],
        narrow: true,
        caption: "The barrel-cam torpedo launcher concept.",
      },
      {
        h: "Two Jobs, One Module",
        text: "We wanted our actuators to be as compact as possible, so the newest claw has the dropper built right into its body. The same module grabs objects and releases markers onto targets, instead of carrying two separate mechanisms.",
        media: ["claw_dropper.png", "claw.mp4"],
        caption: "The combined claw and dropper (left) and the gripper mechanism in action (right).",
      },
      {
        h: "Soft Gripper Fingers",
        text: "Rigid fingers need precise alignment, and an underwater robot that is gently drifting rarely has it. So the claw uses soft fingers that wrap around whatever they grab, which makes grasping far more forgiving of position errors and odd shapes.<br><br>I made them myself. I designed the finger and its mold in CAD and 3D-printed the mold. Then, in the lab, I mixed a two-part PolyTek polyurethane rubber (Shore A 40), poured it into the mold, let it cure and demolded the finished fingers.",
        media: ["soft_finger.png"],
        narrow: true,
        caption: "CAD of the soft finger.",
      },
      {
        h: "Self-Powered Torpedo",
        text: "I also designed a torpedo that carries its own power. I sized the motor and supercapacitors, used reed switches to trigger it, and designed the charge and discharge circuit and its PCB.",
        media: ["circuit.png"],
        narrow: true,
        caption: "Charge and discharge circuit simulation.",
      },
      {
        h: "Perception for the Mission Planner",
        text: "I contributed to the ROS 2 mission planner, which uses object detection to find gates and targets underwater, and started a gripper that learns manipulation from teleoperation demonstrations (LeRobot, PyTorch).",
        media: ["yolo1.jpg", "yolo2.jpg"],
        caption: "YOLO detections of competition props.",
      },
      {
        h: "Leading the Team",
        text: "Looking back, leading this subteam was the most rewarding part of my time at Subbots. When I was still a junior member, we weren't the most motivated group on the team. We spent a lot of time talking about concepts that were never CADed, let alone built. When I took over as lead, and with a wave of motivated new members joining, that changed quickly. Within a year we had designed, built and improved every one of our actuators, and in the years after we kept coming up with novel ideas like the self-powered torpedo and the combined claw and dropper.<br><br>It's been a fun three years, and I'm grateful to my friends at UBC Subbots for so many amazing memories.",
      },
    ],
  },
  /* ================================================================== */
  {
    id: "dubins",
    title: "Dubins & Reeds-Shepp Path Planning for Car-like Robots",
    year: "2026",
    tag: "Motion planning · ETH",
    links: [],
    intro: "Why can a car parallel park even though it can't move sideways? And what is the shortest way to get from one pose to another when you can't turn in place? I implemented the classic geometric answers, Dubins and Reeds-Shepp paths, from scratch. This is the low-speed maneuvering layer of an autonomous car.",
    sections: [
      {
        h: "Planned Paths",
        text: "",
        media: ["dubins_grid.png"],
        caption: "Shortest forward-only paths between two poses. The blue arrow is the start and the green arrow is the goal.",
      },
      {
        h: "Problem Setup",
        text: "The car is a kinematic bicycle with state (x, y, θ). It can't slide sideways, and its tightest turn is set by the wheelbase L and maximum steering angle δ, giving r = L / tan δ. Given a start and a goal pose, the planner must return the shortest path that the car can actually drive. It has to arrive at the right position <i>and</i> facing the right way.<br><br>Before planning anything, I checked the model's controllability symbolically with Chow's theorem. The Lie bracket of \"drive\" and \"steer\" produces sideways motion, which is exactly why parallel parking is possible.",
      },
      {
        h: "Computing Dubins Paths",
        text: "Dubins proved that the shortest path is always at most three segments of maximum-curvature arcs and straight lines, either curve, straight, curve (like LSR) or three curves (like LRL). So the search collapses to geometry. Each pose gets a left and a right turning circle. I construct every valid tangent line between the start and goal circles, plus a third circle touching both for the three-arc case, then keep the shortest candidate. Signed radii let one formula handle all four left/right combinations, and degenerate cases (coincident or overlapping circles) are handled explicitly.",
        code: {
          file: "ex05/algo.py",
          lang: "python",
          src: `
def calculate_tangent_btw_circles(circle_start: Curve, circle_end: Curve) -> list[Line]:
    feasible_connectors = []
    displacement = circle_end.center.p - circle_start.center.p
    distance = float(np.linalg.norm(displacement))
    signed_r_start = circle_start.type.value * circle_start.radius
    signed_r_end = circle_end.type.value * circle_end.radius
    offset = signed_r_end - signed_r_start
    tolerance = 1e-12 * max(circle_start.radius, circle_end.radius, distance)

    if distance <= tolerance:
        if abs(offset) <= tolerance:  # same circle: zero-length connector
            pose = circle_start.start_config
            feasible_connectors.append(Line(pose, pose))
        return feasible_connectors

    # circles too close for this tangent type
    if distance < abs(offset) - tolerance:
        return feasible_connectors

    bearing = np.arctan2(displacement[1], displacement[0])
    heading = bearing - np.arcsin(np.clip(offset / distance, -1.0, 1.0))
    normal_left = np.array([-np.sin(heading), np.cos(heading)])
    start_point = circle_start.center.p - signed_r_start * normal_left
    end_point = circle_end.center.p - signed_r_end * normal_left

    feasible_connectors.append(Line(SE2Transform(start_point, heading), SE2Transform(end_point, heading)))
    return feasible_connectors`,
        },
      },
      {
        h: "Reeds-Shepp Paths",
        text: "Reeds-Shepp paths let the car switch between forward and reverse. Each segment gets a gear, and the planner may insert direction changes (cusps). Long forward loops collapse into short three-point maneuvers, exactly what you do in a tight parking spot.",
        media: ["reeds_grid.png"],
        caption: "Reeds-Shepp paths, where reversing makes tight reorientations far shorter.",
      },
      {
        h: "Spline Feasibility Check",
        text: "A smooth cubic spline between the same poses is often shorter and more comfortable, but the car can only follow it if its curvature never exceeds 1 / r. Rather than sampling points and hoping, I check this exactly. Speed and curvature are polynomials along the spline, so their extremes are found from polynomial roots, and zero-speed points (hidden cusps) are rejected.",
        media: ["spline.png"],
        narrow: true,
        caption: "Spline vs. Dubins between the same start and goal poses.",
      },
      {
        h: "Results",
        text: "Turning radius, turning circles, tangents, Dubins paths, Reeds-Shepp paths, spline feasibility and the controllability check passed every graded test, <b>7 of 7 categories at 100% accuracy</b>.",
      },
    ],
  },

  /* ================================================================== */
  {
    id: "planning",
    title: "Sampling-Based Motion Planning & Collision Checking",
    year: "2026",
    tag: "Motion planning · ETH",
    links: [],
    intro: "Before a robot can plan, it has to answer one question millions of times. Does this move hit anything? I built a mobile robot's planning core from the ground up, with exact collision checks, fast spatial indexing, a Probabilistic Roadmap, and RRT* with informed sampling.",
    sections: [
      {
        h: "Example Paths",
        text: "",
        media: ["rrt_grid.png"],
        caption: "RRT* paths from start (green) to goal (blue) around different obstacle layouts.",
      },
      {
        h: "Problem Setup",
        text: "A circular robot moves in a 2D workspace scattered with circles, triangles and arbitrary polygons. Every planner must return a path that is collision-free <i>along its whole length</i>, not just at its vertices. It is graded on correctness and on solve time, so a checker that is right but slow still loses.",
      },
      {
        h: "Collision Checking",
        text: "I wrote the geometric primitives first, meaning point, segment and circle tests against triangles and polygons, with the robot's radius folded into the geometry. Testing every path segment against every obstacle doesn't scale, so I implemented three faster ways to check a whole path.<br><br><b>Occupancy grid.</b> Rasterize the obstacles once, then check cells.<br><b>R-tree.</b> Index obstacle bounding boxes so each segment is tested only against nearby candidates.<br><b>Optimization-based.</b> Compute the minimum distance between shapes directly.<br><br>Paths are also checked in the robot's own frame after a rigid-body transform, as they would be on a real robot with onboard sensing.",
        media: ["collision_grid.png"],
        caption: "Path segments checked against mixed obstacles. Red crosses mark colliding segments.",
      },
      {
        h: "Probabilistic Roadmap (PRM)",
        text: "When one map serves many requests, it pays to build a roadmap. Free samples within a connection radius are linked by collision-free edges once, then Dijkstra answers each start-to-goal query on the shared graph.",
        media: ["prm.png"],
        narrow: true,
        caption: "One roadmap, three queries.",
      },
      {
        h: "RRT*",
        text: "RRT grows a tree toward random samples. RRT* adds two steps that make it asymptotically optimal. Each new node picks the cheapest collision-free parent nearby, then rewires its neighbours through itself whenever that lowers their cost, pushing the savings down the whole subtree. Once any path to the goal exists, I switch to informed sampling, where new samples come only from the ellipse of states that could still beat the current best, so no effort is wasted elsewhere. A final shortcut pass removes leftover zig-zags. Candidates are tried cheapest-first, so the expensive collision checks stop as soon as no better parent is possible.",
        code: {
          file: "ex06/sampling_planners.py",
          lang: "python",
          src: `
# Choose the cheapest collision-free parent among nearby nodes.
candidates = sorted(nearby.tolist(), key=lambda i: (costs[i] + distances[i], i))
for candidate in candidates:
    candidate_cost = float(costs[candidate] + distances[candidate])
    if candidate_cost >= new_cost:
        break
    if _edge_is_free(points[candidate], new_point, robot_radius, obstacles):
        parent, new_cost = candidate, candidate_cost
        break

# Rewire neighbours whose cost improves through the new node,
# then push the saving down to all of their descendants.
for neighbor in nearby.tolist():
    candidate_cost = new_cost + float(distances[neighbor])
    if candidate_cost + 1e-12 >= costs[neighbor]:
        continue
    if not _edge_is_free(new_point, points[neighbor], robot_radius, obstacles):
        continue
    improvement = candidate_cost - float(costs[neighbor])
    children[parents[neighbor]].remove(neighbor)
    parents[neighbor] = new_index
    children[new_index].add(neighbor)
    stack = [neighbor]
    while stack:
        descendant = stack.pop()
        costs[descendant] += improvement
        stack.extend(sorted(children[descendant]))`,
        },
      },
      {
        h: "Results",
        text: "Collision primitives, rigid-body transforms, all three path checkers, PRM and RRT* passed every graded test group, <b>7 of 7 at 100% accuracy</b>, with a weighted average solve time of 0.21 s.",
      },
    ],
  },

  /* ================================================================== */
  {
    id: "docking",
    title: "Autonomous Spaceship Docking",
    year: "2026",
    tag: "Trajectory optimization",
    links: [],
    intro: "A spaceship with a single steerable rear thruster, a limited fuel tank, planets in the way and asteroids drifting across its path. It has to arrive between the arms of a dock at the right position, angle and speed, and recover if something unexpected shoves it off course.",
    sections: [
      { h: "Example Run", text: "", media: ["hero.png"], narrow: true, caption: "In scenario 4, the red segment is flown during an external disturbance burst. The ship recovers and docks." },
      {
        h: "Problem Setup",
        text: "The ship has eight states (position, heading, two body-frame velocities, spin rate, nozzle angle and mass) and two inputs, thrust and the nozzle's turning rate. Thrust burns fuel in both directions, the nozzle angle and rate are bounded, and the velocities are capped. The score rewards docking without collision first, then penalizes time, path length, fuel use and computation time.",
      },
      {
        h: "Approach",
        text: "<b>1. A rough route.</b> A* finds a way around the inflated planets, and that route seeds the optimizer.<br><b>2. Optimize the real trajectory.</b> Successive convexification (SCvx) repeatedly linearizes the nonlinear dynamics around the current guess and solves a convex problem with trust regions. It finds the thrust profile and the arrival time together. Controls are first-order-hold between knots and integrated with RK4, with exact derivatives of the integrator.<br><b>3. Respect the real shape.</b> The hull is covered by overlapping discs, so the ship can slip through a dock opening that a single bounding circle would never fit. Asteroid positions are predicted along the plan's absolute time.<br><b>4. Track and re-plan.</b> A time-varying LQR follows the plan. The agent estimates external forces from its observations and re-plans from the measured state when errors grow.",
      },
      {
        h: "Results",
        text: "All four public scenarios reached the dock without collision, with an average score of <b>899</b>. On eight extra disturbance variants of the hardest scenario, every run docked safely (mean score 873). Every run also passed a physical-limit audit on thrust, nozzle angle, velocities and fuel.",
        media: ["trajectories.png"],
        caption: "Flown paths in the four public scenarios.",
      },
      {
        h: "Challenges and Fixes",
        text: "<b>Asteroids slipping between checks.</b> A fast asteroid could cross the ship between two collision-checked knots. I added constraints at the interval midpoints and a dense final check against the real hull polygon.<br><br><b>A nozzle that does nothing.</b> At zero thrust, turning the nozzle has no first-order effect, so the optimizer gets no useful gradient. Seeding with a small nonzero thrust profile fixed it.<br><br><b>Planning against the wrong asteroids.</b> After re-planning mid-flight, obstacle predictions must use absolute time (12 to 20 s), not the plan's own clock (0 to 8 s). Otherwise the ship avoids where the asteroids <i>were</i>.<br><br><b>Recovering from a late push.</b> A late disturbance burst left the ship inside its own safety margin, so the optimizer demanded an impossible jump. Recovery plans now start with a small margin that ramps back up over about 1.5 s, and restart from a neutral-nozzle guess. The dense hull check stays strict throughout.",
        media: ["diagnostics.png"],
        caption: "Scenario 4 diagnostics showing tracking errors, commands, fuel and the estimated disturbance (shaded).",
      },
    ],
  },

  /* ================================================================== */
  {
    id: "warehouse",
    title: "Multi-Robot Warehouse Coordination",
    year: "2026",
    tag: "Multi-robot planning · ETH",
    cover: "cover.png",
    links: [],
    intro: "Imagine a warehouse full of robots that all have to work together, but once they start moving, nobody is allowed to talk. That was the final project of our planning course at ETH. Our fleet delivers every package in all the public scenarios without a single collision.",
    sections: [
      {
        h: "Four Robots, Zero Words",
        text: "",
        media: ["fleet.mp4"],
        narrow: true,
        caption: "Four robots sharing narrow aisles, shown at twice the speed. All 6 packages are delivered after 15.6 s.",
      },
      {
        h: "The Rules",
        text: "Every package has a price on it, and the price drops the longer you take. Some packages belong to one specific robot (same color in the video), and it counts for nothing if another robot delivers it. The yellow ones are up for grabs. Some robots can carry two packages and others only one.<br><br>Before the start, a planner sees the whole map and may send one single message to everyone. After that each robot is on its own, with a 5 m LiDAR and no radio. Crash and you lose 500 points, and the broken robot stays there and blocks the way for the others.",
      },
      {
        h: "One Message Has to Be Enough",
        text: "Since nobody can talk later, every argument has to be settled before anyone moves. So we put almost all of the thinking into that one message.<br><br>First, we compute the shortest paths, cutting as tightly around the shelves as the size of the robot allows. Then comes the puzzle of who takes what and in which order. There are far too many combinations to check them all, so the planner starts with a decent split and keeps improving it by swapping packages between robots, changing the order, or making an extra stop at a drop-off when a valuable package is on board.",
        media: ["pipeline.svg"],
        caption: "Everything in the top row happens before the robots start. Orange is what keeps them from crashing.",
      },
      {
        h: "A Timetable, Like for Trains",
        text: "The best routes on paper are useless if two robots meet in the middle of an aisle, because they can't squeeze past each other. So we treat the aisles like train tracks. Each robot books its space second by second, and the next one has to plan around those bookings. It can slow down, wait, or even back up a little to let someone through. We also try different orders of who gets to go first, because sometimes letting the slow one pass first is faster for everyone.",
      },
      {
        h: "Wait, They Don't Even Look?",
        text: "This is the part I find funny. We started with robots that steer around each other using their LiDAR, like you would expect. But the timetable got so precise that the message now contains the exact wheel speeds for every tenth of a second. The robots just close their eyes and follow the beat, like dancers who know the choreography. The LiDAR version is still there as a backup for when no safe timetable can be found.<br><br>To be honest, this only works because the simulator is perfect. On a real floor the wheels slip and the dance falls apart after a few meters, so a real warehouse would need both, the timetable for the big picture and the eyes to correct it on the way.",
      },
      {
        h: "Results",
        text: "We ran the final version on all the public scenarios. One robot delivers its 5 packages in 28.2 s, four robots deliver 6 packages in 15.6 s, and three robots in the open map deliver 12 packages in 21.5 s. <b>No collisions and no package left behind</b>. The planning took between 10 and 27 s on my computer, well within the 60 s we were allowed.",
        media: ["open.mp4", "single.mp4"],
        caption: "Three robots with 12 packages in the open map (left) and one robot on its own (right), both at twice the speed.",
      },
    ],
  },
];

/* ------------------ Other projects (compact, below the main grid) ------------------
   Short entries with no project page. Optional picture: img: "file.png" (in assets/other/).
   Optional link: link: "https://..." */
const OTHER_PROJECTS = [
  {
    id: "swag",
    img: "swag.jpg",
    title: "Uncertainty-Aware Satellite Image Classification",
    where: "ETH Zurich · Probabilistic AI",
    year: "2026",
    text: "Bayesian deep learning with SWAG on a CNN. Averaging 30 sampled networks and calibrating confidence lets the model say \"don't know\" on snowy, cloudy or ambiguous images instead of guessing.",
  },
  {
    id: "policy",
    img: "policy.png",
    title: "Value & Policy Iteration",
    where: "ETH Zurich",
    year: "2026",
    text: "Solved stochastic grid-world MDPs with value and policy iteration, matching the ground-truth policy and value function on all 54 test cases.",
  },
  {
    id: "sindy",
    img: "sindy.png",
    title: "Sparse System Identification",
    where: "Independent study",
    year: "2025",
    text: "Recovered interpretable governing equations from data with SINDy and sparse regression, and used them for MPC and reduced-order modeling.",
  },
  {
    id: "bumps",
    img: "bumps.png",
    title: "Micron-Scale Bump Detection",
    where: "UBC Lubrication Lab",
    year: "2025",
    text: "Two-channel wavelet signal-processing pipeline that detects micron-scale bumps at a 90.2% F1 score in low SNR. Lab automation in LabVIEW and Python.",
  },
  {
    id: "spray",
    img: "spray.jpg",
    title: "Electrostatic Spray for Rail Friction Control",
    where: "UBC Applied Fluid Mechanics Lab",
    year: "2024",
    text: "Designed experiments that improved particle deposition efficiency by 50% and cut friction by 10%. Automated the analysis from one week to one day.",
  },
];

/* ------------------ About section (home page, below projects) ------------------ */
const EXPERIENCE = [
  { what: "Motion Control Team, NomadZ (RoboCup)", where: "ETH Zurich", when: "2026 – now" },
  { what: "Researcher, Computer Vision and Geometry Group", where: "ETH Zurich", when: "2026 – now" },
  { what: "Product Engineering Intern, Xergy Tech", where: "Vancouver", when: "2025 – 2026" },
  { what: "Technical Lead, Airbus Robotics capstone", where: "Vancouver", when: "2025 – 2026" },
  { what: "Researcher, Electric Power & Energy Systems Group", where: "UBC", when: "2025 – 2026" },
  { what: "Design Team Lead, UBC Subbots", where: "UBC", when: "2023 – 2026" },
  { what: "Researcher, Lubrication Lab", where: "UBC", when: "2025" },
  { what: "Researcher, Applied Fluid Mechanics Lab", where: "UBC", when: "2024" },
];

const EDUCATION = [
  { what: "M.Sc. Robotics, Systems and Control", where: "ETH Zurich", when: "2026 – 2028" },
  { what: "B.A.Sc. Mechanical Engineering (Mechatronics), Minor in Commerce", where: "University of British Columbia", when: "2022 – 2026" },
];

const PUBLICATIONS = [
  `<b>R. E. Nashota</b>, M. Phung, J. Jatskevich. "Microcontroller Implementation of Combined MTPA and LUT Correction of BLDC Motors with Large Stator Inductance and Hall Sensors Misalignment." <i>IEEE GPECOM</i>, 2026. <a href="https://doi.org/10.1109/GPECOM70462.2026.11578798">DOI</a>`,
  `<b>R. E. Nashota</b>, M. Phung, J. Jatskevich. "Improved MTPA Control of BLDC Motors with Large Stator Inductance and Hall Misalignment." <i>IEEE INFOTEH</i>, 2026. <a href="https://doi.org/10.1109/INFOTEH68759.2026.11477656">DOI</a>`,
  `<b>R. E. Nashota</b>, et al. RoboSub Technical Design Reports, RoboNation, 2024 &amp; 2025. <a href="https://robonation.org/app/uploads/sites/4/2025/07/RS25_TDR_Univ-of-British-Columbia-Subbots.pdf">2025 report</a>`,
];

const SKILLS = {
  "Control & robotics": "PID, LQR, MPC, SINDy, system identification, motion planning, computer vision, SLAM",
  "Robot learning": "RL (PPO, AMP), imitation learning (ACT, Diffusion Policy, π0.5), sim-to-real",
  "Software": "Python (PyTorch, NumPy, SciPy), C++, MATLAB / Simulink, ROS 2, Git",
  "Simulation": "Isaac Sim, LeRobot, Booster SDK, Gazebo, Meta Quest, Project Aria",
  "Embedded": "STM32, TI C2000, Teensy, Arduino, Siemens PLC, LabVIEW",
  "Hardware": "SolidWorks, ANSYS, Altium, PCB design, 3D printing, CNC, laser cutting, waterjet",
  "Languages": "English (fluent), Indonesian (native), Japanese (intermediate), German (A1)",
};
