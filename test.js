document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('strawHatForm');
  const resultBox = document.getElementById('quizResult');

  const personajes = {
    luffy: {
      nombre: 'Monkey D. Luffy',
      rol: 'Capitán',
      imagen: 'assets/personajes/luffy.jpg',
      descripcion: 'Entusiasta, directo y guiado por su instinto. Valora la libertad por encima de todo y contagia ánimo a quienes lo rodean.'
    },
    zoro: {
      nombre: 'Roronoa Zoro',
      rol: 'Espadachín',
      imagen: 'assets/personajes/zoro.jpg',
      descripcion: 'Serio, leal y disciplinado. Avanza con determinación inquebrantable y respalda a su equipo cuando más se necesita.'
    },
    nami: {
      nombre: 'Nami',
      rol: 'Navegante',
      imagen: 'assets/personajes/nami.jpg',
      descripcion: 'Astuta, observadora y resolutiva. Sabe leer las situaciones con rapidez y mantener el rumbo incluso en días difíciles.'
    },
    usopp: {
      nombre: 'Usopp',
      rol: 'Francotirador',
      imagen: 'assets/personajes/usopp.jpg',
      descripcion: 'Creativo, imaginativo y ocurrente. Encuentra soluciones ingeniosas y aporta chispa en cada aventura.'
    },
    sanji: {
      nombre: 'Sanji',
      rol: 'Cocinero',
      imagen: 'assets/personajes/sanji.jpg',
      descripcion: 'Atento, ingenioso y comprometido con los suyos. Combina buen gusto, carácter y entrega en lo que hace.'
    },
    chopper: {
      nombre: 'Tony Tony Chopper',
      rol: 'Médico',
      imagen: 'assets/personajes/chopper.jpg',
      descripcion: 'Noble, curioso y de gran corazón. Siempre busca aprender más y brindar apoyo sincero a los demás.'
    },
    robin: {
      nombre: 'Nico Robin',
      rol: 'Arqueóloga',
      imagen: 'assets/personajes/robin.jpg',
      descripcion: 'Tranquila, analítica y profunda. Observa lo que otros pasan por alto y aporta claridad en momentos clave.'
    },
    franky: {
      nombre: 'Franky',
      rol: 'Carpintero naval',
      imagen: 'assets/personajes/franky.jpg',
      descripcion: 'Apasionado, práctico y con mucha personalidad. Le gusta crear, mejorar cosas y ponerles su sello propio.'
    },
    brook: {
      nombre: 'Brook',
      rol: 'Músico y espadachín',
      imagen: 'assets/personajes/brook.jpg',
      descripcion: 'Alegre, cortés y optimista. Mantiene el buen ánimo y la música viva sin importar las circunstancias.'
    },
    jinbe: {
      nombre: 'Jinbe',
      rol: 'Timonel',
      imagen: 'assets/personajes/jinbe.jpg',
      descripcion: 'Sereno, honorable y con gran templanza. Aporta equilibrio, palabra firme y seguridad en medio de la tormenta.'
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const scores = {
      luffy: 0,
      zoro: 0,
      nami: 0,
      usopp: 0,
      sanji: 0,
      chopper: 0,
      robin: 0,
      franky: 0,
      brook: 0,
      jinbe: 0
    };

    const formData = new FormData(form);
    for (const choice of formData.values()) {
      if (scores[choice] !== undefined) {
        scores[choice] += 1;
      }
    }

    let bestKey = 'luffy';
    let highestScore = -1;

    for (const [key, value] of Object.entries(scores)) {
      if (value > highestScore) {
        highestScore = value;
        bestKey = key;
      }
    }

    const character = personajes[bestKey];

    resultBox.innerHTML = `
      <span class="brand-tag">RESULTADO DEL TEST (12 PREGUNTAS)</span>
      <h3 style="font-size: 1.65rem; margin-top: 6px;">${character.nombre} — <em>${character.rol}</em></h3>
      <div class="result-character-grid">
        <img
          src="${character.imagen}"
          alt="${character.nombre}"
          class="result-character-img"
          onerror="this.style.display='none';"
        >
        <p style="font-size: 1.05rem; color: #ffffff;">${character.descripcion}</p>
      </div>
    `;

    resultBox.classList.remove('hidden');
    resultBox.scrollIntoView({ behavior: 'smooth' });
  });
});