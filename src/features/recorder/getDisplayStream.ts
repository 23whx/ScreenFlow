export async function getDisplayStream(options: {
  withSystemAudio: boolean;
  fps: number;
}): Promise<MediaStream> {
  const video: DisplayMediaStreamOptions['video'] = {
    frameRate: options.fps,
  } as MediaTrackConstraints;

  const stream = await navigator.mediaDevices.getDisplayMedia({
    video,
    audio: options.withSystemAudio,
  });
  return stream;
}


