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
    0.08 - bounds.min.y * scale,
    -center.z * scale,
  );
  // Keep the procedural mannequin until the replacement is ready.
  watcher.clear();
  watcher.add(model);
  return (dt: number, menu: boolean) => {
    if (!menu && !walk.isRunning()) {
      idle.stop();
      walk.play();
    }
    mixer.update(dt);
  };
}
