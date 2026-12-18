export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      admins: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          email: string
          id: string
          nome: string
          role: string
          tenant_id: string | null
          user_id: string
          whatsapp: string | null
          whatsapp_instancia: string | null
        }
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          email: string
          id?: string
          nome: string
          role?: string
          tenant_id?: string | null
          user_id: string
          whatsapp?: string | null
          whatsapp_instancia?: string | null
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          email?: string
          id?: string
          nome?: string
          role?: string
          tenant_id?: string | null
          user_id?: string
          whatsapp?: string | null
          whatsapp_instancia?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admins_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      agente_argumentos: {
        Row: {
          argumento: string
          ativo: boolean
          categoria: string
          created_at: string | null
          id: string
          ordem: number
          tenant_id: string | null
        }
        Insert: {
          argumento: string
          ativo?: boolean
          categoria: string
          created_at?: string | null
          id?: string
          ordem?: number
          tenant_id?: string | null
        }
        Update: {
          argumento?: string
          ativo?: boolean
          categoria?: string
          created_at?: string | null
          id?: string
          ordem?: number
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agente_argumentos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      agente_config: {
        Row: {
          ativo: boolean
          created_at: string | null
          creditos_boas_vindas: number
          id: string
          instancia_whatsapp: string | null
          modelo: string
          nome_assistente: string
          prompt_extra: string | null
          tenant_id: string | null
          updated_at: string | null
        }
        Insert: {
          ativo?: boolean
          created_at?: string | null
          creditos_boas_vindas?: number
          id?: string
          instancia_whatsapp?: string | null
          modelo?: string
          nome_assistente?: string
          prompt_extra?: string | null
          tenant_id?: string | null
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean
          created_at?: string | null
          creditos_boas_vindas?: number
          id?: string
          instancia_whatsapp?: string | null
          modelo?: string
          nome_assistente?: string
          prompt_extra?: string | null
          tenant_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agente_config_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      agente_config_global: {
        Row: {
          ativo: boolean
          creditos_boas_vindas_padrao: number
          criado_por: string | null
          id: string
          modelo_padrao: string
          nome_assistente: string
          prompt_base: string | null
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          creditos_boas_vindas_padrao?: number
          criado_por?: string | null
          id?: string
          modelo_padrao?: string
          nome_assistente?: string
          prompt_base?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          creditos_boas_vindas_padrao?: number
          criado_por?: string | null
          id?: string
          modelo_padrao?: string
          nome_assistente?: string
          prompt_base?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      agente_creditos: {
        Row: {
          gestor_id: string
          id: string
          saldo: number
          tenant_id: string | null
          updated_at: string | null
        }
        Insert: {
          gestor_id: string
          id?: string
          saldo?: number
          tenant_id?: string | null
          updated_at?: string | null
        }
        Update: {
          gestor_id?: string
          id?: string
          saldo?: number
          tenant_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agente_creditos_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: true
            referencedRelation: "gestores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agente_creditos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      agente_pacotes: {
        Row: {
          ativo: boolean
          created_at: string | null
          creditos: number
          id: string
          nome: string
          ordem: number
          tenant_id: string | null
          valor: number
        }
        Insert: {
          ativo?: boolean
          created_at?: string | null
          creditos: number
          id?: string
          nome: string
          ordem?: number
          tenant_id?: string | null
          valor: number
        }
        Update: {
          ativo?: boolean
          created_at?: string | null
          creditos?: number
          id?: string
          nome?: string
          ordem?: number
          tenant_id?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "agente_pacotes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      agente_recargas: {
        Row: {
          created_at: string | null
          creditos: number
          gestor_id: string
          id: string
          pacote_id: string | null
          pago_em: string | null
          status: string
          tenant_id: string | null
          txid: string
          valor: number
        }
        Insert: {
          created_at?: string | null
          creditos: number
          gestor_id: string
          id?: string
          pacote_id?: string | null
          pago_em?: string | null
          status?: string
          tenant_id?: string | null
          txid: string
          valor: number
        }
        Update: {
          created_at?: string | null
          creditos?: number
          gestor_id?: string
          id?: string
          pacote_id?: string | null
          pago_em?: string | null
          status?: string
          tenant_id?: string | null
          txid?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "agente_recargas_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "gestores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agente_recargas_pacote_id_fkey"
            columns: ["pacote_id"]
            isOneToOne: false
            referencedRelation: "agente_pacotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agente_recargas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      agente_sessoes: {
        Row: {
          created_at: string | null
          dados: Json
          estado: string
          expires_at: string
          gestor_id: string
          id: string
        }
        Insert: {
          created_at?: string | null
          dados?: Json
          estado: string
          expires_at: string
          gestor_id: string
          id?: string
        }
        Update: {
          created_at?: string | null
          dados?: Json
          estado?: string
          expires_at?: string
          gestor_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agente_sessoes_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: true
            referencedRelation: "gestores"
            referencedColumns: ["id"]
          },
        ]
      }
      agente_transacoes: {
        Row: {
          cobranca_id: string | null
          created_at: string | null
          creditos: number
          descricao: string
          gestor_id: string
          id: string
          tenant_id: string | null
          tipo: string
          valor_pago: number | null
        }
        Insert: {
          cobranca_id?: string | null
          created_at?: string | null
          creditos: number
          descricao: string
          gestor_id: string
          id?: string
          tenant_id?: string | null
          tipo: string
          valor_pago?: number | null
        }
        Update: {
          cobranca_id?: string | null
          created_at?: string | null
          creditos?: number
          descricao?: string
          gestor_id?: string
          id?: string
          tenant_id?: string | null
          tipo?: string
          valor_pago?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "agente_transacoes_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "gestores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agente_transacoes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      aluno_medalhas: {
        Row: {
          aluno_id: string
          earned_at: string | null
          id: string
          medalha_id: string
        }
        Insert: {
          aluno_id: string
          earned_at?: string | null
          id?: string
          medalha_id: string
        }
        Update: {
          aluno_id?: string
          earned_at?: string | null
          id?: string
          medalha_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "aluno_medalhas_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aluno_medalhas_medalha_id_fkey"
            columns: ["medalha_id"]
            isOneToOne: false
            referencedRelation: "medalhas_config"
            referencedColumns: ["id"]
          },
        ]
      }
      aluno_pontos: {
        Row: {
          aluno_id: string
          created_at: string | null
          id: string
          motivo: string | null
          quantidade: number
        }
        Insert: {
          aluno_id: string
          created_at?: string | null
          id?: string
          motivo?: string | null
          quantidade: number
        }
        Update: {
          aluno_id?: string
          created_at?: string | null
          id?: string
          motivo?: string | null
          quantidade?: number
        }
        Relationships: [
          {
            foreignKeyName: "aluno_pontos_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
        ]
      }
      alunos: {
        Row: {
          bio: string | null
          cpf: string | null
          created_at: string | null
          data_conclusao: string | null
          data_formacao: string | null
          email: string
          especialista: boolean
          foto_perfil: string | null
          foto_url: string | null
          gestor_nome: string | null
          gestor_whatsapp: string | null
          id: string
          indicador_id: string | null
          link_externo: string | null
          maior_streak: number | null
          nome: string
          numero_registro: number | null
          setup_concluido: boolean | null
          status: string
          streak_atual: number | null
          tenant_id: string | null
          ultimo_estudo_em: string | null
          updated_at: string | null
          user_id: string | null
          whatsapp: string
          whatsapp_validado: boolean | null
          plano: string
          status_assinatura: string | null
          plano_vencimento: string | null
          pix_txid: string | null
          gestor_origem_id: string | null
          gestor_id: string | null
          whatsapp_instancia: string | null
          trial_expira_em: string | null
          indicado_por_aluno_id: string | null
          painel_gestao: boolean | null
          meta_pixel_id: string | null
          termos_aceitos_em: string | null
          ultimo_acesso_em: string | null
          nivel: string | null
          funil_estado: number | null
          funil_pergunta_atual: number | null
          funil_respostas: number[] | null
          funil_iniciado_em: string | null
          funil_concluido_em: string | null
          funil_nota_quiz: number | null
        }
        Insert: {
          bio?: string | null
          cpf?: string | null
          created_at?: string | null
          data_conclusao?: string | null
          data_formacao?: string | null
          email: string
          especialista?: boolean
          foto_perfil?: string | null
          foto_url?: string | null
          gestor_nome?: string | null
          plano?: string
          status_assinatura?: string | null
          plano_vencimento?: string | null
          pix_txid?: string | null
          gestor_origem_id?: string | null
          gestor_id?: string | null
          gestor_whatsapp?: string | null
          id?: string
          indicador_id?: string | null
          link_externo?: string | null
          maior_streak?: number | null
          nome: string
          numero_registro?: number | null
          setup_concluido?: boolean | null
          status?: string
          streak_atual?: number | null
          tenant_id?: string | null
          ultimo_estudo_em?: string | null
          updated_at?: string | null
          user_id?: string | null
          whatsapp: string
          whatsapp_validado?: boolean | null
          whatsapp_instancia?: string | null
          trial_expira_em?: string | null
          indicado_por_aluno_id?: string | null
          painel_gestao?: boolean | null
          meta_pixel_id?: string | null
          termos_aceitos_em?: string | null
          ultimo_acesso_em?: string | null
          nivel?: string | null
          funil_estado?: number | null
          funil_pergunta_atual?: number | null
          funil_respostas?: number[] | null
          funil_iniciado_em?: string | null
          funil_concluido_em?: string | null
          funil_nota_quiz?: number | null
        }
        Update: {
          bio?: string | null
          cpf?: string | null
          created_at?: string | null
          data_conclusao?: string | null
          data_formacao?: string | null
          email?: string
          especialista?: boolean
          foto_perfil?: string | null
          foto_url?: string | null
          gestor_nome?: string | null
          gestor_origem_id?: string | null
          gestor_id?: string | null
          gestor_whatsapp?: string | null
          id?: string
          indicador_id?: string | null
          link_externo?: string | null
          maior_streak?: number | null
          nome?: string
          numero_registro?: number | null
          pix_txid?: string | null
          plano?: string
          plano_vencimento?: string | null
          setup_concluido?: boolean | null
          status?: string
          status_assinatura?: string | null
          streak_atual?: number | null
          tenant_id?: string | null
          ultimo_estudo_em?: string | null
          updated_at?: string | null
          user_id?: string | null
          whatsapp?: string
          whatsapp_validado?: boolean | null
          whatsapp_instancia?: string | null
          trial_expira_em?: string | null
          indicado_por_aluno_id?: string | null
          painel_gestao?: boolean | null
          meta_pixel_id?: string | null
          termos_aceitos_em?: string | null
          ultimo_acesso_em?: string | null
          nivel?: string | null
          funil_estado?: number | null
          funil_pergunta_atual?: number | null
          funil_respostas?: number[] | null
          funil_iniciado_em?: string | null
          funil_concluido_em?: string | null
          funil_nota_quiz?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "alunos_indicador_id_fkey"
            columns: ["indicador_id"]
            isOneToOne: false
            referencedRelation: "indicadores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alunos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      artes_templates: {
        Row: {
          arte_url: string | null
          ativo: boolean | null
          created_at: string | null
          formato: string | null
          foto_altura: number | null
          foto_largura: number | null
          foto_redondo: boolean | null
          foto_x: number | null
          foto_y: number | null
          gestor_id: string | null
          id: string
          tenant_id: string | null
          texto_alinhamento: string | null
          texto_ativo: boolean | null
          texto_cor: string | null
          texto_fonte: string | null
          texto_negrito: boolean | null
          texto_sombra: boolean | null
          texto_tamanho: number | null
          texto_template: string | null
          texto_x: number | null
          texto_y: number | null
          tipo: string
          titulo: string
        }
        Insert: {
          arte_url?: string | null
          ativo?: boolean | null
          created_at?: string | null
          formato?: string | null
          foto_altura?: number | null
          foto_largura?: number | null
          foto_redondo?: boolean | null
          foto_x?: number | null
          foto_y?: number | null
          gestor_id?: string | null
          id?: string
          tenant_id?: string | null
          texto_alinhamento?: string | null
          texto_ativo?: boolean | null
          texto_cor?: string | null
          texto_fonte?: string | null
          texto_negrito?: boolean | null
          texto_sombra?: boolean | null
          texto_tamanho?: number | null
          texto_template?: string | null
          texto_x?: number | null
          texto_y?: number | null
          tipo: string
          titulo: string
        }
        Update: {
          arte_url?: string | null
          ativo?: boolean | null
          created_at?: string | null
          formato?: string | null
          foto_altura?: number | null
          foto_largura?: number | null
          foto_redondo?: boolean | null
          foto_x?: number | null
          foto_y?: number | null
          gestor_id?: string | null
          id?: string
          tenant_id?: string | null
          texto_alinhamento?: string | null
          texto_ativo?: boolean | null
          texto_cor?: string | null
          texto_fonte?: string | null
          texto_negrito?: boolean | null
          texto_sombra?: boolean | null
          texto_tamanho?: number | null
          texto_template?: string | null
          texto_x?: number | null
          texto_y?: number | null
          tipo?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "artes_templates_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "gestores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artes_templates_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          acao: string
          created_at: string
          dados_anteriores: Json | null
          dados_novos: Json | null
          entidade: string
          entidade_id: string | null
          id: string
          ip: string | null
          tenant_id: string | null
          usuario_id: string | null
          usuario_tipo: string | null
        }
        Insert: {
          acao: string
          created_at?: string
          dados_anteriores?: Json | null
          dados_novos?: Json | null
          entidade: string
          entidade_id?: string | null
          id?: string
          ip?: string | null
          tenant_id?: string | null
          usuario_id?: string | null
          usuario_tipo?: string | null
        }
        Update: {
          acao?: string
          created_at?: string
          dados_anteriores?: Json | null
          dados_novos?: Json | null
          entidade?: string
          entidade_id?: string | null
          id?: string
          ip?: string | null
          tenant_id?: string | null
          usuario_id?: string | null
          usuario_tipo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      aula_arquivos: {
        Row: {
          aula_id: string
          created_at: string | null
          id: string
          nome: string
          url: string
        }
        Insert: {
          aula_id: string
          created_at?: string | null
          id?: string
          nome: string
          url: string
        }
        Update: {
          aula_id?: string
          created_at?: string | null
          id?: string
          nome?: string
          url?: string
        }
        Relationships: []
      }
      aula_avaliacoes: {
        Row: {
          aluno_id: string
          aula_id: string
          created_at: string | null
          estrelas: number
          id: string
          sugestao: string | null
        }
        Insert: {
          aluno_id: string
          aula_id: string
          created_at?: string | null
          estrelas: number
          id?: string
          sugestao?: string | null
        }
        Update: {
          aluno_id?: string
          aula_id?: string
          created_at?: string | null
          estrelas?: number
          id?: string
          sugestao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "aula_avaliacoes_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aula_avaliacoes_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "aulas"
            referencedColumns: ["id"]
          },
        ]
      }
      aula_curtidas: {
        Row: {
          aluno_id: string
          aula_id: string
          created_at: string | null
          id: string
        }
        Insert: {
          aluno_id: string
          aula_id: string
          created_at?: string | null
          id?: string
        }
        Update: {
          aluno_id?: string
          aula_id?: string
          created_at?: string | null
          id?: string
        }
        Relationships: []
      }
      aulas: {
        Row: {
          ao_vivo_data: string | null
          ao_vivo_link: string | null
          ao_vivo_plataforma: string | null
          bloquear_avancar: boolean | null
          bloquear_link_externo: boolean | null
          bloquear_links_app: boolean | null
          capa_url: string | null
          created_at: string | null
          descricao: string | null
          duracao_minutos: number | null
          espera_horas: number
          id: string
          liberacao_modo: string
          link_externo_titulo: string | null
          modulo_id: string
          mostrar_link_externo: boolean | null
          mostrar_links_app: boolean | null
          ordem: number
          publicado: boolean | null
          quiz_aprovacao_minima: number
          quiz_max_tentativas: number | null
          quiz_qtd_questoes: number
          quiz_sim_nao_nao_mensagem: string | null
          quiz_sim_nao_pergunta: string | null
          quiz_sim_nao_perguntas: Json | null
          quiz_tipo: string | null
          tenant_id: string | null
          titulo: string
          updated_at: string | null
          validade_meses: number | null
          video_url: string | null
          youtube_video_id: string
        }
        Insert: {
          ao_vivo_data?: string | null
          ao_vivo_link?: string | null
          ao_vivo_plataforma?: string | null
          bloquear_avancar?: boolean | null
          bloquear_link_externo?: boolean | null
          bloquear_links_app?: boolean | null
          capa_url?: string | null
          created_at?: string | null
          descricao?: string | null
          duracao_minutos?: number | null
          espera_horas?: number
          id?: string
          liberacao_modo?: string
          link_externo_titulo?: string | null
          modulo_id: string
          mostrar_link_externo?: boolean | null
          mostrar_links_app?: boolean | null
          ordem: number
          publicado?: boolean | null
          quiz_aprovacao_minima?: number
          quiz_max_tentativas?: number | null
          quiz_qtd_questoes?: number
          quiz_sim_nao_nao_mensagem?: string | null
          quiz_sim_nao_pergunta?: string | null
          quiz_sim_nao_perguntas?: Json | null
          quiz_tipo?: string | null
          tenant_id?: string | null
          titulo: string
          updated_at?: string | null
          validade_meses?: number | null
          video_url?: string | null
          youtube_video_id: string
        }
        Update: {
          ao_vivo_data?: string | null
          ao_vivo_link?: string | null
          ao_vivo_plataforma?: string | null
          bloquear_avancar?: boolean | null
          bloquear_link_externo?: boolean | null
          bloquear_links_app?: boolean | null
          capa_url?: string | null
          created_at?: string | null
          descricao?: string | null
          duracao_minutos?: number | null
          espera_horas?: number
          id?: string
          liberacao_modo?: string
          link_externo_titulo?: string | null
          modulo_id?: string
          mostrar_link_externo?: boolean | null
          mostrar_links_app?: boolean | null
          ordem?: number
          publicado?: boolean | null
          quiz_aprovacao_minima?: number
          quiz_max_tentativas?: number | null
          quiz_qtd_questoes?: number
          quiz_sim_nao_nao_mensagem?: string | null
          quiz_sim_nao_pergunta?: string | null
          quiz_sim_nao_perguntas?: Json | null
          quiz_tipo?: string | null
          tenant_id?: string | null
          titulo?: string
          updated_at?: string | null
          validade_meses?: number | null
          video_url?: string | null
          youtube_video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "aulas_modulo_id_fkey"
            columns: ["modulo_id"]
            isOneToOne: false
            referencedRelation: "modulos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aulas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      aulas_ao_vivo: {
        Row: {
          created_at: string | null
          criado_por: string
          data_hora: string
          descricao: string | null
          duracao_minutos: number | null
          gestor_id: string | null
          gravacao_url: string | null
          id: string
          lembrete_enviado: boolean | null
          link: string
          obrigatoria: boolean | null
          plataforma: string
          titulo: string
        }
        Insert: {
          created_at?: string | null
          criado_por?: string
          data_hora: string
          descricao?: string | null
          duracao_minutos?: number | null
          gestor_id?: string | null
          gravacao_url?: string | null
          id?: string
          lembrete_enviado?: boolean | null
          link: string
          obrigatoria?: boolean | null
          plataforma: string
          titulo: string
        }
        Update: {
          created_at?: string | null
          criado_por?: string
          data_hora?: string
          descricao?: string | null
          duracao_minutos?: number | null
          gestor_id?: string | null
          gravacao_url?: string | null
          id?: string
          lembrete_enviado?: boolean | null
          link?: string
          obrigatoria?: boolean | null
          plataforma?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "aulas_ao_vivo_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "gestores"
            referencedColumns: ["id"]
          },
        ]
      }
      biblioteca: {
        Row: {
          ativo: boolean | null
          autor: string | null
          capa_url: string | null
          categoria: string | null
          created_at: string | null
          descricao: string | null
          duracao: string | null
          id: string
          ordem: number | null
          plano: string | null
          tenant_id: string | null
          tipo: string | null
          titulo: string
          url: string
        }
        Insert: {
          ativo?: boolean | null
          autor?: string | null
          capa_url?: string | null
          categoria?: string | null
          created_at?: string | null
          descricao?: string | null
          duracao?: string | null
          id?: string
          ordem?: number | null
          plano?: string | null
          tenant_id?: string | null
          tipo?: string | null
          titulo: string
          url: string
        }
        Update: {
          ativo?: boolean | null
          autor?: string | null
          capa_url?: string | null
          categoria?: string | null
          created_at?: string | null
          descricao?: string | null
          duracao?: string | null
          id?: string
          ordem?: number | null
          plano?: string | null
          tenant_id?: string | null
          tipo?: string | null
          titulo?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "biblioteca_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      cache_placas: {
        Row: {
          ano_fab: string | null
          ano_mod: string | null
          atualizado_em: string
          chassi: string | null
          codigo_fipe: string | null
          combustivel: string | null
          cor: string | null
          marca: string | null
          modelo: string | null
          placa: string
          renavam: string | null
        }
        Insert: {
          ano_fab?: string | null
          ano_mod?: string | null
          atualizado_em?: string
          chassi?: string | null
          codigo_fipe?: string | null
          combustivel?: string | null
          cor?: string | null
          marca?: string | null
          modelo?: string | null
          placa: string
          renavam?: string | null
        }
        Update: {
          ano_fab?: string | null
          ano_mod?: string | null
          atualizado_em?: string
          chassi?: string | null
          codigo_fipe?: string | null
          combustivel?: string | null
          cor?: string | null
          marca?: string | null
          modelo?: string | null
          placa?: string
          renavam?: string | null
        }
        Relationships: []
      }
      clientes: {
        Row: {
          ativo: boolean | null
          contato_email: string | null
          contato_nome: string | null
          contato_whatsapp: string | null
          cpf_cnpj: string | null
          created_at: string | null
          dominio: string | null
          gestor_ativo: boolean | null
          id: string
          limite_consultores: number | null
          mensalidade: number | null
          nome: string
          observacoes: string | null
          pix_txid: string | null
          plano: string | null
          status_pagamento: string | null
          tipo: string | null
          ultimo_pagamento: string | null
          vencimento_dia: number | null
        }
        Insert: {
          ativo?: boolean | null
          contato_email?: string | null
          contato_nome?: string | null
          contato_whatsapp?: string | null
          cpf_cnpj?: string | null
          created_at?: string | null
          dominio?: string | null
          gestor_ativo?: boolean | null
          id?: string
          limite_consultores?: number | null
          mensalidade?: number | null
          nome: string
          observacoes?: string | null
          pix_txid?: string | null
          plano?: string | null
          status_pagamento?: string | null
          tipo?: string | null
          ultimo_pagamento?: string | null
          vencimento_dia?: number | null
        }
        Update: {
          ativo?: boolean | null
          contato_email?: string | null
          contato_nome?: string | null
          contato_whatsapp?: string | null
          cpf_cnpj?: string | null
          created_at?: string | null
          dominio?: string | null
          gestor_ativo?: boolean | null
          id?: string
          limite_consultores?: number | null
          mensalidade?: number | null
          nome?: string
          observacoes?: string | null
          pix_txid?: string | null
          plano?: string | null
          status_pagamento?: string | null
          tipo?: string | null
          ultimo_pagamento?: string | null
          vencimento_dia?: number | null
        }
        Relationships: []
      }
      cncpv_assinaturas: {
        Row: {
          aluno_id: string | null
          assinado_em: string | null
          cpf: string | null
          created_at: string | null
          email: string | null
          hash_contrato: string | null
          id: string
          ip: string | null
          nome: string
          numero_registro: string | null
          pdf_status: string | null
          pdf_url: string | null
          revogado_em: string | null
          revogado_motivo: string | null
          status: string | null
          termos_aceitos: Json | null
          whatsapp: string | null
        }
        Insert: {
          aluno_id?: string | null
          assinado_em?: string | null
          cpf?: string | null
          created_at?: string | null
          email?: string | null
          hash_contrato?: string | null
          id?: string
          ip?: string | null
          nome: string
          numero_registro?: string | null
          pdf_status?: string | null
          pdf_url?: string | null
          revogado_em?: string | null
          revogado_motivo?: string | null
          status?: string | null
          termos_aceitos?: Json | null
          whatsapp?: string | null
        }
        Update: {
          aluno_id?: string | null
          assinado_em?: string | null
          cpf?: string | null
          created_at?: string | null
          email?: string | null
          hash_contrato?: string | null
          id?: string
          ip?: string | null
          nome?: string
          numero_registro?: string | null
          pdf_status?: string | null
          pdf_url?: string | null
          revogado_em?: string | null
          revogado_motivo?: string | null
          status?: string | null
          termos_aceitos?: Json | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cncpv_assinaturas_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
        ]
      }
      cobrancas: {
        Row: {
          cliente_id: string | null
          codigo_barras: string | null
          created_at: string | null
          id: string
          pago_em: string | null
          pdf_url: string | null
          pix_copia_cola: string | null
          qrcode_base64: string | null
          status: string | null
          tipo: string | null
          txid: string | null
          valor: number
          vencimento: string
        }
        Insert: {
          cliente_id?: string | null
          codigo_barras?: string | null
          created_at?: string | null
          id?: string
          pago_em?: string | null
          pdf_url?: string | null
          pix_copia_cola?: string | null
          qrcode_base64?: string | null
          status?: string | null
          tipo?: string | null
          txid?: string | null
          valor: number
          vencimento: string
        }
        Update: {
          cliente_id?: string | null
          codigo_barras?: string | null
          created_at?: string | null
          id?: string
          pago_em?: string | null
          pdf_url?: string | null
          pix_copia_cola?: string | null
          qrcode_base64?: string | null
          status?: string | null
          tipo?: string | null
          txid?: string | null
          valor?: number
          vencimento?: string
        }
        Relationships: [
          {
            foreignKeyName: "cobrancas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      comentarios: {
        Row: {
          aluno_id: string | null
          aula_id: string
          created_at: string | null
          id: string
          parent_id: string | null
          texto: string
        }
        Insert: {
          aluno_id?: string | null
          aula_id: string
          created_at?: string | null
          id?: string
          parent_id?: string | null
          texto: string
        }
        Update: {
          aluno_id?: string | null
          aula_id?: string
          created_at?: string | null
          id?: string
          parent_id?: string | null
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: "comentarios_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comentarios_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "aulas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comentarios_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comentarios"
            referencedColumns: ["id"]
          },
        ]
      }
      configuracoes: {
        Row: {
          chave: string
          descricao: string | null
          tenant_id: string | null
          updated_at: string | null
          valor: Json
        }
        Insert: {
          chave: string
          descricao?: string | null
          tenant_id?: string | null
          updated_at?: string | null
          valor: Json
        }
        Update: {
          chave?: string
          descricao?: string | null
          tenant_id?: string | null
          updated_at?: string | null
          valor?: Json
        }
        Relationships: [
          {
            foreignKeyName: "configuracoes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      consultas: {
        Row: {
          created_at: string
          custo: number | null
          descricao: string | null
          documento: string
          email: string
          id: string
          plano: string
          resultado: Json | null
          status: string
          tenant_id: string | null
          tipo: string
        }
        Insert: {
          created_at?: string
          custo?: number | null
          descricao?: string | null
          documento: string
          email: string
          id?: string
          plano?: string
          resultado?: Json | null
          status?: string
          tenant_id?: string | null
          tipo?: string
        }
        Update: {
          created_at?: string
          custo?: number | null
          descricao?: string | null
          documento?: string
          email?: string
          id?: string
          plano?: string
          resultado?: Json | null
          status?: string
          tenant_id?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      contrato_assinantes: {
        Row: {
          assinado_em: string | null
          assinatura_url: string | null
          contrato_id: string
          cpf: string | null
          created_at: string
          email: string | null
          id: string
          ip_assinatura: string | null
          nome: string
          ordem: number
          papel: string
          status: string
          token_acesso: string | null
          token_expira_em: string | null
          whatsapp: string | null
        }
        Insert: {
          assinado_em?: string | null
          assinatura_url?: string | null
          contrato_id: string
          cpf?: string | null
          created_at?: string
          email?: string | null
          id?: string
          ip_assinatura?: string | null
          nome: string
          ordem?: number
          papel?: string
          status?: string
          token_acesso?: string | null
          token_expira_em?: string | null
          whatsapp?: string | null
        }
        Update: {
          assinado_em?: string | null
          assinatura_url?: string | null
          contrato_id?: string
          cpf?: string | null
          created_at?: string
          email?: string | null
          id?: string
          ip_assinatura?: string | null
          nome?: string
          ordem?: number
          papel?: string
          status?: string
          token_acesso?: string | null
          token_expira_em?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contrato_assinantes_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos_digitais"
            referencedColumns: ["id"]
          },
        ]
      }
      contrato_gatilhos: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          ref_id: string | null
          template_id: string
          tenant_id: string | null
          tipo: string
          variaveis_fixas: Json
        }
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          ref_id?: string | null
          template_id: string
          tenant_id?: string | null
          tipo?: string
          variaveis_fixas?: Json
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          ref_id?: string | null
          template_id?: string
          tenant_id?: string | null
          tipo?: string
          variaveis_fixas?: Json
        }
        Relationships: [
          {
            foreignKeyName: "contrato_gatilhos_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "contrato_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contrato_gatilhos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      contrato_templates: {
        Row: {
          arquivado: boolean
          ativo: boolean
          corpo_html: string
          created_at: string
          criado_por: string | null
          descricao: string | null
          id: string
          nome: string
          tenant_id: string | null
          updated_at: string
          variaveis: Json
        }
        Insert: {
          arquivado?: boolean
          ativo?: boolean
          corpo_html?: string
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          id?: string
          nome: string
          tenant_id?: string | null
          updated_at?: string
          variaveis?: Json
        }
        Update: {
          arquivado?: boolean
          ativo?: boolean
          corpo_html?: string
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          tenant_id?: string | null
          updated_at?: string
          variaveis?: Json
        }
        Relationships: [
          {
            foreignKeyName: "contrato_templates_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      contratos: {
        Row: {
          aluno_id: string | null
          assinado_em: string | null
          clausulas_aceitas: Json | null
          cnpj_mei: string | null
          cpf: string | null
          created_at: string | null
          email: string | null
          hash_contrato: string | null
          id: string
          ip: string | null
          nome: string
          numero_registro: string | null
          pdf_status: string | null
          pdf_url: string | null
          sede_mei: string | null
          tenant_id: string | null
          whatsapp: string
        }
        Insert: {
          aluno_id?: string | null
          assinado_em?: string | null
          clausulas_aceitas?: Json | null
          cnpj_mei?: string | null
          cpf?: string | null
          created_at?: string | null
          email?: string | null
          hash_contrato?: string | null
          id?: string
          ip?: string | null
          nome: string
          numero_registro?: string | null
          pdf_status?: string | null
          pdf_url?: string | null
          sede_mei?: string | null
          tenant_id?: string | null
          whatsapp: string
        }
        Update: {
          aluno_id?: string | null
          assinado_em?: string | null
          clausulas_aceitas?: Json | null
          cnpj_mei?: string | null
          cpf?: string | null
          created_at?: string | null
          email?: string | null
          hash_contrato?: string | null
          id?: string
          ip?: string | null
          nome?: string
          numero_registro?: string | null
          pdf_status?: string | null
          pdf_url?: string | null
          sede_mei?: string | null
          tenant_id?: string | null
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "contratos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      contratos_digitais: {
        Row: {
          assinado_avp_em: string | null
          assinatura_avp_url: string | null
          contrato_base_id: string | null
          corpo_renderizado: string
          created_at: string
          criado_por: string | null
          gatilho_ref_id: string | null
          gatilho_tipo: string | null
          hash_final: string | null
          id: string
          numero_registro: string
          pdf_url: string | null
          status: string
          template_id: string | null
          tenant_id: string | null
          tipo: string
          titulo: string
          updated_at: string
          variaveis_usadas: Json
        }
        Insert: {
          assinado_avp_em?: string | null
          assinatura_avp_url?: string | null
          contrato_base_id?: string | null
          corpo_renderizado?: string
          created_at?: string
          criado_por?: string | null
          gatilho_ref_id?: string | null
          gatilho_tipo?: string | null
          hash_final?: string | null
          id?: string
          numero_registro: string
          pdf_url?: string | null
          status?: string
          template_id?: string | null
          tenant_id?: string | null
          tipo?: string
          titulo: string
          updated_at?: string
          variaveis_usadas?: Json
        }
        Update: {
          assinado_avp_em?: string | null
          assinatura_avp_url?: string | null
          contrato_base_id?: string | null
          corpo_renderizado?: string
          created_at?: string
          criado_por?: string | null
          gatilho_ref_id?: string | null
          gatilho_tipo?: string | null
          hash_final?: string | null
          id?: string
          numero_registro?: string
          pdf_url?: string | null
          status?: string
          template_id?: string | null
          tenant_id?: string | null
          tipo?: string
          titulo?: string
          updated_at?: string
          variaveis_usadas?: Json
        }
        Relationships: [
          {
            foreignKeyName: "contratos_digitais_contrato_base_id_fkey"
            columns: ["contrato_base_id"]
            isOneToOne: false
            referencedRelation: "contratos_digitais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_digitais_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "contrato_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_digitais_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos_painel: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          descricao: string | null
          id: string
          ordem: number | null
          painel: string
          pdf_url: string
          titulo: string
        }
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          ordem?: number | null
          painel?: string
          pdf_url: string
          titulo: string
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          ordem?: number | null
          painel?: string
          pdf_url?: string
          titulo?: string
        }
        Relationships: []
      }
      eventos: {
        Row: {
          cidade: string | null
          created_at: string | null
          data_hora: string
          descricao: string | null
          gestor_id: string | null
          id: string
          imagem_url: string | null
          titulo: string
        }
        Insert: {
          cidade?: string | null
          created_at?: string | null
          data_hora: string
          descricao?: string | null
          gestor_id?: string | null
          id?: string
          imagem_url?: string | null
          titulo: string
        }
        Update: {
          cidade?: string | null
          created_at?: string | null
          data_hora?: string
          descricao?: string | null
          gestor_id?: string | null
          id?: string
          imagem_url?: string | null
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "eventos_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "gestores"
            referencedColumns: ["id"]
          },
        ]
      }
      fila_whatsapp: {
        Row: {
          created_at: string
          erro: string | null
          id: string
          instancia: string | null
          mensagem: string
          numero: string
          processado_em: string | null
          status: string
          tenant_id: string | null
          tentativas: number
        }
        Insert: {
          created_at?: string
          erro?: string | null
          id?: string
          instancia?: string | null
          mensagem: string
          numero: string
          processado_em?: string | null
          status?: string
          tenant_id?: string | null
          tentativas?: number
        }
        Update: {
          created_at?: string
          erro?: string | null
          id?: string
          instancia?: string | null
          mensagem?: string
          numero?: string
          processado_em?: string | null
          status?: string
          tenant_id?: string | null
          tentativas?: number
        }
        Relationships: [
          {
            foreignKeyName: "fila_whatsapp_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_respostas: {
        Row: {
          aluno_id: string | null
          created_at: string | null
          id: string
          texto: string
          topico_id: string
        }
        Insert: {
          aluno_id?: string | null
          created_at?: string | null
          id?: string
          texto: string
          topico_id: string
        }
        Update: {
          aluno_id?: string | null
          created_at?: string | null
          id?: string
          texto?: string
          topico_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_respostas_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_respostas_topico_id_fkey"
            columns: ["topico_id"]
            isOneToOne: false
            referencedRelation: "forum_topicos"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_topicos: {
        Row: {
          aluno_id: string | null
          created_at: string | null
          descricao: string | null
          fixado: boolean | null
          id: string
          titulo: string
        }
        Insert: {
          aluno_id?: string | null
          created_at?: string | null
          descricao?: string | null
          fixado?: boolean | null
          id?: string
          titulo: string
        }
        Update: {
          aluno_id?: string | null
          created_at?: string | null
          descricao?: string | null
          fixado?: boolean | null
          id?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_topicos_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
        ]
      }
      gestor_pagamentos: {
        Row: {
          charge_id: number | null
          created_at: string | null
          gestor_id: string
          id: string
          pago_em: string | null
          payment_url: string | null
          pix_copia_cola: string | null
          plano_meses: number | null
          qrcode_base64: string | null
          status: string
          tenant_id: string | null
          tipo: string | null
          txid: string | null
          valor: number
          vencimento: string | null
        }
        Insert: {
          charge_id?: number | null
          created_at?: string | null
          gestor_id: string
          id?: string
          pago_em?: string | null
          payment_url?: string | null
          pix_copia_cola?: string | null
          plano_meses?: number | null
          qrcode_base64?: string | null
          status?: string
          tenant_id?: string | null
          tipo?: string | null
          txid?: string | null
          valor?: number
          vencimento?: string | null
        }
        Update: {
          charge_id?: number | null
          created_at?: string | null
          gestor_id?: string
          id?: string
          pago_em?: string | null
          payment_url?: string | null
          pix_copia_cola?: string | null
          plano_meses?: number | null
          qrcode_base64?: string | null
          status?: string
          tenant_id?: string | null
          tipo?: string | null
          txid?: string | null
          valor?: number
          vencimento?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gestor_pagamentos_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "gestores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gestor_pagamentos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      gestor_registros: {
        Row: {
          created_at: string | null
          data_referencia: string | null
          descricao: string | null
          gestor_id: string | null
          id: string
          quantidade: number | null
          tipo: string
          valor: number | null
        }
        Insert: {
          created_at?: string | null
          data_referencia?: string | null
          descricao?: string | null
          gestor_id?: string | null
          id?: string
          quantidade?: number | null
          tipo: string
          valor?: number | null
        }
        Update: {
          created_at?: string | null
          data_referencia?: string | null
          descricao?: string | null
          gestor_id?: string | null
          id?: string
          quantidade?: number | null
          tipo?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "gestor_registros_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "gestores"
            referencedColumns: ["id"]
          },
        ]
      }
      gestores: {
        Row: {
          ativo: boolean | null
          cpf: string | null
          created_at: string | null
          email: string
          foto_perfil: string | null
          id: string
          indicado_por_gestor_id: string | null
          link_externo: string | null
          nome: string
          pix_txid: string | null
          plano_vencimento: string | null
          status_assinatura: string | null
          tenant_id: string | null
          trial_expira_em: string | null
          user_id: string | null
          whatsapp: string
          whatsapp_instancia: string | null
        }
        Insert: {
          ativo?: boolean | null
          cpf?: string | null
          created_at?: string | null
          email: string
          foto_perfil?: string | null
          id?: string
          indicado_por_gestor_id?: string | null
          link_externo?: string | null
          nome: string
          pix_txid?: string | null
          plano_vencimento?: string | null
          status_assinatura?: string | null
          tenant_id?: string | null
          trial_expira_em?: string | null
          user_id?: string | null
          whatsapp: string
          whatsapp_instancia?: string | null
        }
        Update: {
          ativo?: boolean | null
          cpf?: string | null
          created_at?: string | null
          email?: string
          foto_perfil?: string | null
          id?: string
          indicado_por_gestor_id?: string | null
          link_externo?: string | null
          nome?: string
          pix_txid?: string | null
          plano_vencimento?: string | null
          status_assinatura?: string | null
          tenant_id?: string | null
          trial_expira_em?: string | null
          user_id?: string | null
          whatsapp?: string
          whatsapp_instancia?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gestores_indicado_por_gestor_id_fkey"
            columns: ["indicado_por_gestor_id"]
            isOneToOne: false
            referencedRelation: "gestores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gestores_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      indicadores: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          email: string | null
          id: string
          nome: string
          tenant_id: string | null
          tipo: string
          updated_at: string | null
          whatsapp: string
        }
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          email?: string | null
          id?: string
          nome: string
          tenant_id?: string | null
          tipo: string
          updated_at?: string | null
          whatsapp: string
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          email?: string | null
          id?: string
          nome?: string
          tenant_id?: string | null
          tipo?: string
          updated_at?: string | null
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "indicadores_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      medalhas_config: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          descricao: string | null
          icone: string | null
          id: string
          nome: string
          tipo: string
        }
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          descricao?: string | null
          icone?: string | null
          id?: string
          nome: string
          tipo: string
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          descricao?: string | null
          icone?: string | null
          id?: string
          nome?: string
          tipo?: string
        }
        Relationships: []
      }
      mensagens_log: {
        Row: {
          chave: string
          created_at: string | null
          destinatario: string
          enviado_em: string
          id: string
          tenant_id: string | null
        }
        Insert: {
          chave: string
          created_at?: string | null
          destinatario: string
          enviado_em?: string
          id?: string
          tenant_id?: string | null
        }
        Update: {
          chave?: string
          created_at?: string | null
          destinatario?: string
          enviado_em?: string
          id?: string
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mensagens_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      mensagens_template: {
        Row: {
          chave: string
          created_at: string
          id: string
          tenant_id: string | null
          texto: string
          updated_at: string
        }
        Insert: {
          chave: string
          created_at?: string
          id?: string
          tenant_id?: string | null
          texto: string
          updated_at?: string
        }
        Update: {
          chave?: string
          created_at?: string
          id?: string
          tenant_id?: string | null
          texto?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mensagens_template_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      modulos: {
        Row: {
          capa_url: string | null
          cert_assinatura_cargo: string | null
          cert_assinatura_nome: string | null
          cert_assinatura_url: string | null
          cert_assinatura_y: number | null
          cert_ativo: boolean | null
          cert_logo_dir_url: string | null
          cert_logo_esq_url: string | null
          cert_logo_tam: number | null
          cert_logo_y: number | null
          cert_nome_cor: string | null
          cert_nome_estilo: string | null
          cert_nome_tamanho: number | null
          cert_nome_y: number | null
          cert_template_url: string | null
          created_at: string | null
          descricao: string | null
          id: string
          ordem: number
          perfis_permitidos: string[] | null
          publicado: boolean | null
          tenant_id: string | null
          titulo: string
          updated_at: string | null
        }
        Insert: {
          capa_url?: string | null
          cert_assinatura_cargo?: string | null
          cert_assinatura_nome?: string | null
          cert_assinatura_url?: string | null
          cert_assinatura_y?: number | null
          cert_ativo?: boolean | null
          cert_logo_dir_url?: string | null
          cert_logo_esq_url?: string | null
          cert_logo_tam?: number | null
          cert_logo_y?: number | null
          cert_nome_cor?: string | null
          cert_nome_estilo?: string | null
          cert_nome_tamanho?: number | null
          cert_nome_y?: number | null
          cert_template_url?: string | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          ordem: number
          perfis_permitidos?: string[] | null
          publicado?: boolean | null
          tenant_id?: string | null
          titulo: string
          updated_at?: string | null
        }
        Update: {
          capa_url?: string | null
          cert_assinatura_cargo?: string | null
          cert_assinatura_nome?: string | null
          cert_assinatura_url?: string | null
          cert_assinatura_y?: number | null
          cert_ativo?: boolean | null
          cert_logo_dir_url?: string | null
          cert_logo_esq_url?: string | null
          cert_logo_tam?: number | null
          cert_logo_y?: number | null
          cert_nome_cor?: string | null
          cert_nome_estilo?: string | null
          cert_nome_tamanho?: number | null
          cert_nome_y?: number | null
          cert_template_url?: string | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          ordem?: number
          perfis_permitidos?: string[] | null
          publicado?: boolean | null
          tenant_id?: string | null
          titulo?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "modulos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      noticias: {
        Row: {
          conteudo: string | null
          created_at: string | null
          id: string
          imagem_url: string | null
          publicado: boolean | null
          titulo: string
        }
        Insert: {
          conteudo?: string | null
          created_at?: string | null
          id?: string
          imagem_url?: string | null
          publicado?: boolean | null
          titulo: string
        }
        Update: {
          conteudo?: string | null
          created_at?: string | null
          id?: string
          imagem_url?: string | null
          publicado?: boolean | null
          titulo?: string
        }
        Relationships: []
      }
      otp_whatsapp: {
        Row: {
          codigo: string
          created_at: string | null
          expira_em: string
          id: string
          usado: boolean | null
          whatsapp: string
        }
        Insert: {
          codigo: string
          created_at?: string | null
          expira_em: string
          id?: string
          usado?: boolean | null
          whatsapp: string
        }
        Update: {
          codigo?: string
          created_at?: string | null
          expira_em?: string
          id?: string
          usado?: boolean | null
          whatsapp?: string
        }
        Relationships: []
      }
      pdf_jobs: {
        Row: {
          contrato_id: string | null
          created_at: string
          erro: string | null
          id: string
          processado_em: string | null
          status: string
          tenant_id: string | null
          tentativas: number
        }
        Insert: {
          contrato_id?: string | null
          created_at?: string
          erro?: string | null
          id?: string
          processado_em?: string | null
          status?: string
          tenant_id?: string | null
          tentativas?: number
        }
        Update: {
          contrato_id?: string | null
          created_at?: string
          erro?: string | null
          id?: string
          processado_em?: string | null
          status?: string
          tenant_id?: string | null
          tentativas?: number
        }
        Relationships: [
          {
            foreignKeyName: "pdf_jobs_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
        ]
      }
      perfis: {
        Row: {
          ativo: boolean | null
          atualizado_em: string | null
          obs_admin: string | null
          pode_cnpj: boolean | null
          pode_cpf: boolean | null
          pode_lote: boolean | null
          pode_placa: boolean | null
          saldo_consultas: number
          tenant_id: string | null
          tenant_role: string | null
          user_id: string
        }
        Insert: {
          ativo?: boolean | null
          atualizado_em?: string | null
          obs_admin?: string | null
          pode_cnpj?: boolean | null
          pode_cpf?: boolean | null
          pode_lote?: boolean | null
          pode_placa?: boolean | null
          saldo_consultas?: number
          tenant_id?: string | null
          tenant_role?: string | null
          user_id: string
        }
        Update: {
          ativo?: boolean | null
          atualizado_em?: string | null
          obs_admin?: string | null
          pode_cnpj?: boolean | null
          pode_cpf?: boolean | null
          pode_lote?: boolean | null
          pode_placa?: boolean | null
          saldo_consultas?: number
          tenant_id?: string | null
          tenant_role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "perfis_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      planos_recarga: {
        Row: {
          ativo: boolean | null
          consultas: number
          created_at: string | null
          descricao: string | null
          destaque: boolean | null
          economia_texto: string | null
          id: string
          nome: string
          ordem: number | null
          preco: number
        }
        Insert: {
          ativo?: boolean | null
          consultas: number
          created_at?: string | null
          descricao?: string | null
          destaque?: boolean | null
          economia_texto?: string | null
          id?: string
          nome: string
          ordem?: number | null
          preco: number
        }
        Update: {
          ativo?: boolean | null
          consultas?: number
          created_at?: string | null
          descricao?: string | null
          destaque?: boolean | null
          economia_texto?: string | null
          id?: string
          nome?: string
          ordem?: number | null
          preco?: number
        }
        Relationships: []
      }
      premios: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          custo_pontos: number
          descricao: string | null
          id: string
          nome: string
          quantidade_disponivel: number | null
        }
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          custo_pontos?: number
          descricao?: string | null
          id?: string
          nome: string
          quantidade_disponivel?: number | null
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          custo_pontos?: number
          descricao?: string | null
          id?: string
          nome?: string
          quantidade_disponivel?: number | null
        }
        Relationships: []
      }
      pro_lembretes: {
        Row: {
          created_at: string | null
          enviado: boolean | null
          gestor_id: string
          id: string
          lembrar_em: string
          mensagem: string
        }
        Insert: {
          created_at?: string | null
          enviado?: boolean | null
          gestor_id: string
          id?: string
          lembrar_em: string
          mensagem: string
        }
        Update: {
          created_at?: string | null
          enviado?: boolean | null
          gestor_id?: string
          id?: string
          lembrar_em?: string
          mensagem?: string
        }
        Relationships: [
          {
            foreignKeyName: "pro_lembretes_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "gestores"
            referencedColumns: ["id"]
          },
        ]
      }
      pro_registros: {
        Row: {
          created_at: string | null
          data: string | null
          descricao: string | null
          gestor_id: string
          id: string
          tipo: string
          valor: number | null
        }
        Insert: {
          created_at?: string | null
          data?: string | null
          descricao?: string | null
          gestor_id: string
          id?: string
          tipo: string
          valor?: number | null
        }
        Update: {
          created_at?: string | null
          data?: string | null
          descricao?: string | null
          gestor_id?: string
          id?: string
          tipo?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pro_registros_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "gestores"
            referencedColumns: ["id"]
          },
        ]
      }
      progresso: {
        Row: {
          acertos: number
          aluno_id: string
          aprovado: boolean
          aula_id: string
          created_at: string | null
          id: string
          pendente_liberacao: boolean
          percentual: number
          proxima_aula_liberada_em: string | null
          respostas: Json | null
          tenant_id: string | null
          tentativa_numero: number
          total_questoes: number
          whatsapp_notificado: boolean | null
          whatsapp_notificado_em: string | null
        }
        Insert: {
          acertos: number
          aluno_id: string
          aprovado: boolean
          aula_id: string
          created_at?: string | null
          id?: string
          pendente_liberacao?: boolean
          percentual: number
          proxima_aula_liberada_em?: string | null
          respostas?: Json | null
          tenant_id?: string | null
          tentativa_numero?: number
          total_questoes: number
          whatsapp_notificado?: boolean | null
          whatsapp_notificado_em?: string | null
        }
        Update: {
          acertos?: number
          aluno_id?: string
          aprovado?: boolean
          aula_id?: string
          created_at?: string | null
          id?: string
          pendente_liberacao?: boolean
          percentual?: number
          proxima_aula_liberada_em?: string | null
          respostas?: Json | null
          tenant_id?: string | null
          tentativa_numero?: number
          total_questoes?: number
          whatsapp_notificado?: boolean | null
          whatsapp_notificado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "progresso_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "progresso_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "aulas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "progresso_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth_key: string
          created_at: string | null
          endpoint: string
          id: string
          p256dh: string
          user_id: string
        }
        Insert: {
          auth_key: string
          created_at?: string | null
          endpoint: string
          id?: string
          p256dh: string
          user_id: string
        }
        Update: {
          auth_key?: string
          created_at?: string | null
          endpoint?: string
          id?: string
          p256dh?: string
          user_id?: string
        }
        Relationships: []
      }
      questoes: {
        Row: {
          alternativas: Json
          ativa: boolean | null
          aula_id: string
          created_at: string | null
          enunciado: string
          explicacao: string | null
          id: string
          ordem: number
          updated_at: string | null
        }
        Insert: {
          alternativas: Json
          ativa?: boolean | null
          aula_id: string
          created_at?: string | null
          enunciado: string
          explicacao?: string | null
          id?: string
          ordem: number
          updated_at?: string | null
        }
        Update: {
          alternativas?: Json
          ativa?: boolean | null
          aula_id?: string
          created_at?: string | null
          enunciado?: string
          explicacao?: string | null
          id?: string
          ordem?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "questoes_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "aulas"
            referencedColumns: ["id"]
          },
        ]
      }
      reacoes_aula: {
        Row: {
          aluno_id: string
          aula_id: string
          comentario: string | null
          created_at: string | null
          id: string
          nota: number
        }
        Insert: {
          aluno_id: string
          aula_id: string
          comentario?: string | null
          created_at?: string | null
          id?: string
          nota: number
        }
        Update: {
          aluno_id?: string
          aula_id?: string
          comentario?: string | null
          created_at?: string | null
          id?: string
          nota?: number
        }
        Relationships: []
      }
      resgates: {
        Row: {
          aluno_id: string
          created_at: string | null
          id: string
          premio_id: string
          status: string | null
        }
        Insert: {
          aluno_id: string
          created_at?: string | null
          id?: string
          premio_id: string
          status?: string | null
        }
        Update: {
          aluno_id?: string
          created_at?: string | null
          id?: string
          premio_id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resgates_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resgates_premio_id_fkey"
            columns: ["premio_id"]
            isOneToOne: false
            referencedRelation: "premios"
            referencedColumns: ["id"]
          },
        ]
      }
      super_admins: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          email: string
          id: string
          nome: string
          user_id: string | null
        }
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          email: string
          id?: string
          nome: string
          user_id?: string | null
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          email?: string
          id?: string
          nome?: string
          user_id?: string | null
        }
        Relationships: []
      }
      tenant_domains: {
        Row: {
          created_at: string | null
          domain: string
          tenant_id: string
        }
        Insert: {
          created_at?: string | null
          domain: string
          tenant_id: string
        }
        Update: {
          created_at?: string | null
          domain?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_domains_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          ativo: boolean
          atualizado_em: string
          cor_primaria: string
          cor_secundaria: string
          cor_texto: string
          criado_em: string
          dominio: string | null
          email_contato: string | null
          id: string
          logo_url: string | null
          nome: string
          nome_fantasia: string | null
          preco_cpf: number | null
          preco_veiculo: number | null
          saldo_cpf: number
          saldo_veiculo: number
          slug: string
          telefone: string | null
        }
        Insert: {
          ativo?: boolean
          atualizado_em?: string
          cor_primaria?: string
          cor_secundaria?: string
          cor_texto?: string
          criado_em?: string
          dominio?: string | null
          email_contato?: string | null
          id?: string
          logo_url?: string | null
          nome: string
          nome_fantasia?: string | null
          preco_cpf?: number | null
          preco_veiculo?: number | null
          saldo_cpf?: number
          saldo_veiculo?: number
          slug: string
          telefone?: string | null
        }
        Update: {
          ativo?: boolean
          atualizado_em?: string
          cor_primaria?: string
          cor_secundaria?: string
          cor_texto?: string
          criado_em?: string
          dominio?: string | null
          email_contato?: string | null
          id?: string
          logo_url?: string | null
          nome?: string
          nome_fantasia?: string | null
          preco_cpf?: number | null
          preco_veiculo?: number | null
          saldo_cpf?: number
          saldo_veiculo?: number
          slug?: string
          telefone?: string | null
        }
        Relationships: []
      }
      transacoes_pix: {
        Row: {
          consultas: number
          criado_em: string | null
          id: string
          pago_em: string | null
          plano_id: string
          status: string
          txid: string
          user_id: string | null
          valor: number
        }
        Insert: {
          consultas: number
          criado_em?: string | null
          id?: string
          pago_em?: string | null
          plano_id: string
          status?: string
          txid: string
          user_id?: string | null
          valor: number
        }
        Update: {
          consultas?: number
          criado_em?: string | null
          id?: string
          pago_em?: string | null
          plano_id?: string
          status?: string
          txid?: string
          user_id?: string | null
          valor?: number
        }
        Relationships: []
      }
      verificacao_otp: {
        Row: {
          canal: string | null
          codigo: string
          created_at: string | null
          expira_em: string
          id: string
          usado: boolean | null
          user_id: string
        }
        Insert: {
          canal?: string | null
          codigo: string
          created_at?: string | null
          expira_em: string
          id?: string
          usado?: boolean | null
          user_id: string
        }
        Update: {
          canal?: string | null
          codigo?: string
          created_at?: string | null
          expira_em?: string
          id?: string
          usado?: boolean | null
          user_id?: string
        }
        Relationships: []
      }
      webhook_events: {
        Row: {
          created_at: string
          erro: string | null
          fonte: string
          id: string
          payload: Json
          processado_em: string | null
          status: string
          tentativas: number
          txid: string
        }
        Insert: {
          created_at?: string
          erro?: string | null
          fonte?: string
          id?: string
          payload: Json
          processado_em?: string | null
          status?: string
          tentativas?: number
          txid: string
        }
        Update: {
          created_at?: string
          erro?: string | null
          fonte?: string
          id?: string
          payload?: Json
          processado_em?: string | null
          status?: string
          tentativas?: number
          txid?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      auth_admin_tenant_id: { Args: never; Returns: string }
      auth_aluno_id: { Args: never; Returns: string }
      auth_gestor_id: { Args: never; Returns: string }
      gerar_numero_contrato: { Args: { p_tenant_id?: string }; Returns: string }
      gerar_numero_registro_aluno: { Args: never; Returns: number }
      obter_trilha_aluno: {
        Args: { p_aluno_id: string }
        Returns: {
          aula_descricao: string
          aula_id: string
          aula_ordem: number
          aula_titulo: string
          capa_url: string
          duracao_minutos: number
          liberada_em: string
          melhor_percentual: number
          modulo_id: string
          modulo_ordem: number
          modulo_titulo: string
          progresso_created_at: string
          status: string
          validade_meses: number
          youtube_video_id: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
