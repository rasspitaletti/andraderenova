# Andrade Renova — site institucional

Site estático (HTML, CSS e JavaScript puros, sem dependências nem etapa de build).

## Estrutura

```
index.html                 página única com todas as seções
assets/css/styles.css      estilos (cores e tipografia em variáveis no topo)
assets/js/config.js        contatos: número do WhatsApp e Instagram
assets/js/main.js          menu, animações, filtros, galeria, visualizador, controle da obra
assets/img/                fotos (webp em 800 e 1400 px), logo, imagem de compartilhamento
assets/video/              vídeos otimizados (sem áudio) e capas
assets/icons/              favicon e ícones do app
```

## Ativar o WhatsApp

Edite `assets/js/config.js` e preencha `whatsappNumber` só com dígitos (código do país + DDD + número).
O botão flutuante e o botão da seção de contato passam a abrir a conversa com a mensagem de `whatsappMessage`.
Enquanto o campo estiver vazio, os botões mostram "WhatsApp em breve" e não abrem nenhum link.

## Visualizar localmente

```
python -m http.server 5510
```

Depois abra http://localhost:5510.

## Antes de publicar

- Troque `https://www.andraderenova.com.br/` em `<link rel="canonical">` (no `index.html`) pelo domínio real.
- Fotos e vídeos vêm do Instagram oficial @andraderenova.
