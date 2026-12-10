import { clinic } from '../services/clinic.js';

const fn = (name, description, properties, required = []) => ({ type: 'function', function: { name, description, parameters: { type: 'object', properties, required, additionalProperties: false } } });
const str = (description) => ({ type: 'string', description });
export const definitions = [
  fn('consultar_especialidades', 'Lista as modalidades de dança oferecidas pelo Studio Movimento.', {}),
  fn('consultar_medicos', 'Lista os professores de dança, opcionalmente por modalidade.', { specialty_id: str('UUID da modalidade') }),
  fn('consultar_horarios', 'Consulta horários de aula com vaga no banco.', { doctor_id: str('UUID do professor'), specialty_id: str('UUID da modalidade'), from: str('Data inicial YYYY-MM-DD'), to: str('Data final YYYY-MM-DD') }, ['from', 'to']),
  fn('cadastrar_paciente', 'Identifica o aluno pelo e-mail ou cadastra um novo aluno.', { full_name: str('Nome completo'), email: str('E-mail'), phone: str('Telefone') }, ['full_name', 'email', 'phone']),
  fn('consultar_agendamentos', 'Lista as aulas agendadas na sessão atual.', { patient_id: str('UUID do aluno') }, ['patient_id']),
  fn('criar_agendamento', 'Agenda uma aula após confirmação explícita do usuário.', { patient_id: str('UUID do aluno'), slot_id: str('UUID do horário') }, ['patient_id', 'slot_id']),
  fn('cancelar_agendamento', 'Cancela uma aula da sessão atual após confirmação explícita.', { appointment_id: str('UUID do agendamento') }, ['appointment_id'])
];
const handlers = { consultar_especialidades: () => clinic.specialties(), consultar_medicos: args => clinic.doctors(args), consultar_horarios: args => clinic.availability(args), cadastrar_paciente: args => clinic.patient(args), consultar_agendamentos: (args, session) => clinic.appointments(args, session), criar_agendamento: (args, session) => clinic.book(args, session), cancelar_agendamento: (args, session) => clinic.cancel(args, session) };
export async function execute(name, args, session) {
  if (!Object.hasOwn(handlers, name)) throw new Error('Ferramenta desconhecida');
  return handlers[name](args, session);
}
