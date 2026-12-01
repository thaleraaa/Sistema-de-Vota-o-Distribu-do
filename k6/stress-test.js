
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';

const BASE_URL = 'http://localhost';

const CANDIDATES = [
  '4d55e00f-6f54-4107-9359-da130b705c77',
  'c56d59b4-a297-4cc0-8c2e-8e1908dc0446',
];

// Contadores de erros
const voteErrors = new Counter('vote_errors');
const resultErrors = new Counter('result_errors');

export const options = {
  stages: [
    { duration: '1m', target: 200 },
    { duration: '1m', target: 400 },
    { duration: '1m', target: 600 },
    { duration: '1m', target: 800 },
    { duration: '2m', target: 1000 },
    { duration: '30s', target: 0 },
  ],

  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<500'],
  },
};

function cpf(vu, iter) {
  return String(vu * 100000 + iter).padStart(11, '0');
}

export default function () {
  const candidate_id =
    CANDIDATES[Math.floor(Math.random() * CANDIDATES.length)];

  // Registrar voto
  const voteRes = http.post(
    `${BASE_URL}/vote`,
    JSON.stringify({
      CPF: cpf(__VU, __ITER),
      candidate_id,
    }),
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  const voteAccepted = check(voteRes, {
    'voto aceito (201)': (r) => r.status === 201,
  });

  if (!voteAccepted) {
    voteErrors.add(1, {
      status: String(voteRes.status),
    });
  }

  // Consultar resultados
  const resultRes = http.get(`${BASE_URL}/votes`);

  const resultOk = check(resultRes, {
    'resultado ok (200)': (r) => r.status === 200,
  });

  if (!resultOk) {
    resultErrors.add(1, {
      status: String(resultRes.status),
    });
  }

  sleep(0.5);
}
