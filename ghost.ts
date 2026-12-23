import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { watcher } from "./world";

export async function loadGhost() {
  const { scene, animations } = await new GLTFLoader().loadAsync("/ghost.glb");
  const mixer = new T.AnimationMixer(scene);
  const idleClip = T.AnimationClip.findByName(animations, "idle_1");
  const walkClip = T.AnimationClip.findByName(animations, "walk");
  if (!idleClip || !walkClip) throw new Error("Missing ghost animation");
  const idle = mixer.clipAction(idleClip);
  const walk = mixer.clipAction(walkClip);
  idle.play();
  mixer.update(0);
  const bounds = new T.Box3().setFromObject(scene, true);
  const scale = 1.85 / (bounds.max.y - bounds.min.y);
  const center = bounds.getCenter(new T.Vector3());
  const model = new T.Group();
  model.add(scene);
  model.scale.setScalar(scale);
  model.position.set(
    -center.x * scale,
    0.005 - bounds.min.y * scale,
    -center.z * scale,
  );
  // Keep the procedural mannequin until the replacement is ready.
  watcher.clear();
  // The GLB strides toward (-0.79, 0, 0.61). Face local +Z.
  const facing = new T.Group();
  facing.rotation.y = 0.91;
  facing.add(model);
  watcher.add(facing);

  // One complete left/right cycle covers approximately 1.06 world units.
  const stride = 1.06;
  const secondsPerUnit = walkClip.duration / stride;
  function advance(distance: number) {
    if (idle.isRunning() || !walk.isRunning()) {
      idle.stop();
      walk.reset().play();
    }
    mixer.update(distance * secondsPerUnit);
  }

  let remaining = stride * 2;
  const destination = watcher.position.z;
  function intro(dt: number) {
    if (remaining > 0) {
      const distance = Math.min(remaining, dt * 0.92);
      remaining -= distance;
      watcher.position.z = destination - remaining;
      advance(distance);
      if (!remaining) {
        idle.reset().play();
        walk.crossFadeTo(idle, 0.3, false);
      }
    } else mixer.update(dt);
  }
  return { advance, intro };
}
