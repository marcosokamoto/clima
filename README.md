
# Clima 🌤️

Aplicação web de previsão meteorológica que permite consultar as condições climáticas atuais e acompanhar a previsão do tempo para os próximos dias.

O projeto utiliza dados reais da API Open-Meteo e apresenta as informações em uma interface minimalista, responsiva e adaptável aos temas claro e escuro.

## ✨ Funcionalidades

- Pesquisa de cidades pelo nome.
- Consulta da previsão utilizando a localização atual.
- Exibição das condições meteorológicas atuais.
- Temperatura atual e sensação térmica.
- Temperaturas máxima e mínima.
- Umidade do ar.
- Velocidade e direção do vento.
- Probabilidade de chuva.
- Índice UV.
- Horários do nascer e pôr do sol.
- Previsão meteorológica por hora.
- Previsão para os próximos sete dias.
- Alternância entre Celsius e Fahrenheit.
- Alternância entre modo claro e escuro.
- Interface responsiva para diferentes dispositivos.
- Estados de carregamento, mensagens de erro e opção de tentar novamente.

## 🛠️ Tecnologias

O projeto foi desenvolvido utilizando:

- **HTML5:** estrutura e organização do conteúdo.
- **CSS3:** estilização, responsividade e temas visuais.
- **JavaScript:** funcionalidades e integração com a API.
- **Open-Meteo:** fornecimento de dados meteorológicos e pesquisa de localidades.

## 🌐 API

O Clima utiliza os serviços gratuitos da [Open-Meteo](https://open-meteo.com/).

São utilizadas duas APIs:

- **Geocoding API:** pesquisa cidades e obtém suas coordenadas geográficas.
- **Weather Forecast API:** fornece as condições meteorológicas atuais e as previsões horárias e diárias.

A aplicação realiza as consultas diretamente pelo navegador, sem necessidade de servidor próprio ou chave de API para o uso gratuito não comercial.

Consulte a [documentação oficial da Open-Meteo](https://open-meteo.com/en/docs) para conhecer os detalhes e as condições de utilização.

## 🚀 Como executar

1. Baixe ou clone este repositório.
2. Abra a pasta do projeto.
3. Execute o arquivo `index.html` em um navegador ou utilize uma extensão de servidor local.
4. Pesquise uma cidade ou autorize o acesso à localização para consultar a previsão meteorológica.

**Observação:** para utilizar a localização geográfica, a aplicação precisa ser executada em um ambiente seguro, como HTTPS ou localhost. A abertura direta pelo arquivo `file://` pode impedir o funcionamento desse recurso.

Também é necessário ter conexão com a internet para consultar os dados meteorológicos.

## ♿ Acessibilidade

A aplicação considera boas práticas de acessibilidade, incluindo:

- Estrutura semântica em HTML.
- Elementos interativos acessíveis.
- Indicação visual de foco.
- Contraste adequado entre textos e elementos.
- Textos legíveis em diferentes tamanhos de tela.
- Suporte à navegação por teclado.
- Adaptação para dispositivos móveis e computadores.

## 🎨 Interface

O Clima utiliza uma identidade visual minimalista, com foco na legibilidade e na organização das informações.

A interface oferece dois temas:

- **Modo escuro:** aparência escura com detalhes em roxo e azul.
- **Modo claro:** aparência clara com contraste adaptado.

## 📌 Sobre o projeto

O Clima é um projeto independente desenvolvido como parte do meu portfólio, com o objetivo de explorar o desenvolvimento de aplicações web, consumo de APIs externas e manipulação de dados meteorológicos utilizando JavaScript puro.

A proposta é demonstrar como criar uma aplicação funcional, leve e responsiva sem depender de frameworks ou estruturas complexas.

## 📄 Licença e atribuição

Os dados meteorológicos são fornecidos pela [Open-Meteo](https://open-meteo.com/).

Consulte os [termos de utilização](https://open-meteo.com/en/terms) e as condições de atribuição aplicáveis ao serviço.

---

Desenvolvido por **Marcos Okamoto**.
