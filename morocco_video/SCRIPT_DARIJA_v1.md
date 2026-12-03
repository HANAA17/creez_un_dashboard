# Version darija — « بحرين، قارتين، بلاد وحدة » (BROUILLON, à faire relire par un locuteur natif)

Même sujet et mêmes scènes que la version anglaise (voir README.md). Durée visée : 65–72 s. Les faits et dates sont identiques ; ils restent à revérifier.

| # | Voix off (darija, écriture arabe) | Texte à l'écran |
|---|---|---|
| 1 | واش كنتي عارف بلي المغرب هو البلاد الوحيدة فإفريقيا اللي عندها شاطئ على المحيط الأطلسي وعلى البحر الأبيض المتوسط؟ هادي هي بلادنا. | بلاد وحدة · بحرين / المغرب |
| 2 | كاينة فالركن الشمالي الغربي ديال إفريقيا، وكتفصلها على أوروبا غير 14 كيلومتر. هاد الممر الضيق هو مضيق جبل طارق. | 14 كم / مضيق جبل طارق |
| 3 | ومن قديم الزمان، اللي كيعدي من هنا كيبدل التاريخ. الفينيقيين بناو موانئ هنا من تقريبا 3000 عام. ومن بعد، الرومان حكمو الشمال تحت اسم موريطانيا الطنجية. | الفينيقيون · ولاية موريطانيا الطنجية |
| 4 | وفعام 711، طارق بن زياد دا الجيش ديالو وعدا من هاد المضيق نحو شبه الجزيرة الإيبيرية. | 711 |
| 5 | من بعد جاو الدول. الأدارسة بناو فاس فعام 789. جاو المرابطين، الموحدين، السعديين، والعلويين كيحكمو من 1666 حتى لليوم. | 789 · 1070 · 1147 · 1549 · 1666 |
| 6 | وداخل البلاد، الطبيعة بزاف مختلفة. جبال الأطلس كتوصل لـ 4167 متر فتوبقال، أعلى قمة فشمال إفريقيا، ومن الجنوب كتبدا الصحراء. | توبقال 4167 م / الصحراء |
| 7 | ومن 1956 رجع المغرب مستقل. وبقا جسر بين القارات: بحرين، قارتين، وآلاف السنين ديال التاريخ فبلاد وحدة. | 1956 الاستقلال / المغرب |

## Points à vérifier avec un locuteur natif
- Naturel du darija (ex. « كتفصلها » / « دا الجيش ديالو »), orthographe usuelle des mots darija.
- Prononciation : فاس، توبقال، طارق بن زياد، موريطانيا الطنجية، الإيبيرية.
- Chaque phrase est plus longue qu'en anglais : la durée finale dépend de l'audio réel.

## Ce qui bloque l'exécution complète (constaté dans cette session)
- **ElevenLabs** : aucun connecteur, aucune clé, hôte `api.elevenlabs.io` refusé par le proxy. Mon seul moteur vocal local (Kokoro) ne parle pas arabe : je ne peux pas produire une voix darija crédible.
- **Hypermotion** : aucun outil ni connecteur, hôte refusé. Je ne connais pas son API et n'invente pas d'appels.
- Possible : rendre les visuels avec mon moteur actuel (cartes en canvas) avec texte arabe et sous-titres darija, une fois l'audio réel disponible pour caler le montage.

## Statut (mise à jour)
- Voix off générée avec ElevenLabs (voix « Saad – Moroccan Mystery Storyteller », modèle eleven_v4), vitesse accélérée de 1,11× pour tenir en 74 s.
- Visuels : moteur de cartes maison (pas Hypermotion). Texte arabe en Noto Sans Arabic, de droite à gauche.
- Sorties : `out/morocco_explainer_darija_9x16.mp4`, `out/morocco_subtitles_darija.srt`.
- Non vérifié : la qualité du darija et la prononciation (je n'ai pas pu écouter l'audio, seulement contrôler durées et horodatages). Relecture par un locuteur natif nécessaire.
