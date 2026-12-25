import * as THREE from '/vendor/three/three.module.js';
import { GLTFLoader } from '/vendor/three/GLTFLoader.js';

function releaseAsset(model) {
  model.traverse(item => {
    item.geometry?.dispose();
    for (const material of [item.material].flat()) {
      if (!material) continue;
      for (const value of Object.values(material)) {
        if (value?.isTexture) value.dispose();
      }
      material.dispose();
    }
  });
}

export async function showSculpture(host, url) {
  if (url !== '/design-assets/dna-sculpture-trellis2.glb') throw Error('Unreviewed model');
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  let model;
  try {
    ({ scene: model } = await new GLTFLoader().loadAsync(url));
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  const bounds = new THREE.Box3().setFromObject(model);
  const extent = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const largest = Math.max(extent.x, extent.y, extent.z);
  if (!Number.isFinite(largest) || largest <= 0) {
    releaseAsset(model);
    renderer.dispose();
    throw Error('Empty model');
  }
  model.position.sub(center);
  const mount = new THREE.Group();
  mount.add(model);
  mount.scale.setScalar(2 / largest);
  const scene = new THREE.Scene();
  scene.add(mount, new THREE.HemisphereLight(0xfff7da, 0x776353, 2.1));
  const key = new THREE.DirectionalLight(0xfff8e4, 3.25);
  key.position.set(2, 3, 5);
  scene.add(key);
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 15);
  function redraw() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.position.set(0, .15, camera.aspect < 1 ? 5.5 / camera.aspect : 4.6);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    renderer.render(scene, camera);
  }
  const surface = document.createElement('div');
  surface.className = 'home-gallery__model';
  surface.append(renderer.domElement);
  host.append(surface);
  const resize = new ResizeObserver(redraw);
  resize.observe(host);
  redraw();
  return {
    rotate() {
      mount.rotation.y += Math.PI / 6;
      redraw();
    },
    dispose() {
      resize.disconnect();
      surface.remove();
      releaseAsset(model);
      renderer.dispose();
    },
  };
}
