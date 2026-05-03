const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://xbikdfapsosbeswonznt.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhiaWtkZmFwc29zYmVzd29uem50Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Nzc1MDQyOSwiZXhwIjoyMDkzMzI2NDI5fQ.ipWalgkSTMiqVHSMm2ZR5rfEt1ss9Im9uOdICxwiEQk'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function setup() {
  console.log('Iniciando criação das tabelas...')
  
  const query = `
    CREATE TABLE IF NOT EXISTS clientes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      created_at TIMESTAMPTZ DEFAULT now(),
      nome TEXT NOT NULL,
      telefone TEXT NOT NULL,
      data_nascimento DATE,
      observacoes TEXT
    );

    CREATE TABLE IF NOT EXISTS servicos (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      created_at TIMESTAMPTZ DEFAULT now(),
      nome TEXT NOT NULL,
      preco DECIMAL(10,2) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS agendamentos (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      created_at TIMESTAMPTZ DEFAULT now(),
      data DATE NOT NULL,
      hora TIME NOT NULL,
      cliente_id UUID REFERENCES clientes(id),
      servico_id UUID REFERENCES servicos(id),
      status TEXT DEFAULT 'pendente'
    );

    CREATE TABLE IF NOT EXISTS transacoes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      created_at TIMESTAMPTZ DEFAULT now(),
      tipo TEXT NOT NULL,
      valor DECIMAL(10,2) NOT NULL,
      descricao TEXT,
      data DATE DEFAULT current_date,
      agendamento_id UUID REFERENCES agendamentos(id)
    );

    ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
    ALTER TABLE servicos ENABLE ROW LEVEL SECURITY;
    ALTER TABLE agendamentos ENABLE ROW LEVEL SECURITY;
    ALTER TABLE transacoes ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS "Permitir Tudo" ON clientes;
    CREATE POLICY "Permitir Tudo" ON clientes FOR ALL USING (true) WITH CHECK (true);
    DROP POLICY IF EXISTS "Permitir Tudo" ON servicos;
    CREATE POLICY "Permitir Tudo" ON servicos FOR ALL USING (true) WITH CHECK (true);
    DROP POLICY IF EXISTS "Permitir Tudo" ON agendamentos;
    CREATE POLICY "Permitir Tudo" ON agendamentos FOR ALL USING (true) WITH CHECK (true);
    DROP POLICY IF EXISTS "Permitir Tudo" ON transacoes;
    CREATE POLICY "Permitir Tudo" ON transacoes FOR ALL USING (true) WITH CHECK (true);
  `

  const { error } = await supabase.rpc('exec_sql', { sql: query }).catch(e => ({ error: e }))
  
  if (error) {
    // Se o RPC não existir, vamos tentar rodar direto via API se possível (mais difícil)
    // Mas o David pode colar isso no SQL Editor do Supabase!
    console.error('Erro ao rodar SQL via RPC (isso é normal se o RPC não existir):', error.message)
    console.log('\n--- COPIE O SQL ABAIXO E COLE NO SQL EDITOR DO SUPABASE ---\n')
    console.log(query)
    console.log('\n--- FIM DO SQL ---')
  } else {
    console.log('Tabelas criadas com sucesso via RPC!')
  }
}

setup()
