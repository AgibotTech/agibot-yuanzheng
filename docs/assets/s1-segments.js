/* Shared, frame-aligned cuts from the S1 homepage montage (30 fps). */
(()=>{
 const segments=[
  {
    "id": "c3",
    "start": 0,
    "end": 9.6,
    "posterTime": 6,
    "position": "60% center",
    "video": "assets/s1-demos/c3-montage.mp4",
    "poster": "assets/s1-demos/c3-montage.jpg"
  },
  {
    "id": "c2",
    "start": 9.6,
    "end": 16.466666666666665,
    "posterTime": 12,
    "position": "60% center",
    "video": "assets/s1-demos/c2-montage.mp4",
    "poster": "assets/s1-demos/c2-montage.jpg"
  },
  {
    "id": "c4",
    "start": 16.466666666666665,
    "end": 21.466666666666665,
    "posterTime": 19,
    "position": "53% center",
    "video": "assets/s1-demos/c4-montage.mp4",
    "poster": "assets/s1-demos/c4-montage.jpg"
  },
  {
    "id": "c1",
    "start": 21.466666666666665,
    "end": 32.13333333333333,
    "posterTime": 24,
    "position": "66% center",
    "video": "assets/s1-demos/c1-montage.mp4",
    "poster": "assets/s1-demos/c1-montage.jpg"
  }
];
 window.S1_SEGMENTS=Object.freeze(segments.map(Object.freeze));
 window.s1SegmentAt=time=>{const duration=segments[segments.length-1].end;const t=Math.max(0,Number(time)||0)%duration;return segments.find(s=>t>=s.start&&t<s.end)||segments[0]};
})();
