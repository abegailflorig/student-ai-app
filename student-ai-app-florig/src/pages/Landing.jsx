export default function Landing() {
  return (
    <main className="flex flex-col items-center justify-center flex-grow p-10">
      <div className="bg-white rounded-2xl shadow-2xl p-10 max-w-2xl text-center">
        <img
          src="picture.jpg"
          alt="Profile"
          className="mx-auto mb-6 border-4 border-purple-300 shadow-lg rounded-full w-60 h-60 transform transition-transform duration-[500ms] ease-in-out hover:scale-105"
        />
        <h1 className="text-4xl font-bold text-purple-700 mb-4">
          Abegail D. Florig
        </h1>
        <p className="text-gray-700 leading-relaxed mb-6">
          Hello! I’m Abegail, a BSIT student. My IT journey started
          in first year when I was first introduced to web development and
          problem solving. I didn’t really have a choice when I first took IT,
          but over time, I’ve started to enjoy it — especially when it comes
          to designing websites. I love making things look creative and
          visually appealing, even though the coding part can still be
          challenging for me. Still, every project I work on helps me learn
          more and slowly become better at both design and development.
        </p>
      </div>
    </main>
  );
}
