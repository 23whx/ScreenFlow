export async function mixSystemAndMic(
  displayStream: MediaStream,
  includeMic: boolean,
): Promise<MediaStream> {
  if (!includeMic) return displayStream;

  const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
  const audioContext = new AudioContext();
  const destination = audioContext.createMediaStreamDestination();

  const sources = [
    audioContext.createMediaStreamSource(displayStream),
    audioContext.createMediaStreamSource(mic),
  ];
  for (const src of sources) src.connect(destination);

  const mixed = new MediaStream([
    ...displayStream.getVideoTracks(),
    ...destination.stream.getAudioTracks(),
  ]);
  return mixed;
}


