"""Render both static homepages. Run python3 build_portfolio.py after editing."""
from pathlib import Path
from html import escape

ROOT = Path(__file__).resolve().parent
jobs = [
 ('AD Interactive · Nissan Motor', 'Jul 2026–present', 'Python Engineer', 'Pythonエンジニア', 'Maintain a Linux audio-monitoring application. Trace real-time stream failures across Python workers, device logs and USB communication.', '日産自動車でLinux上の音声監視アプリを担当。Pythonのマルチプロセス処理、端末ログ、USB通信を調べ、リアルタイム音声の不具合を切り分ける。'),
 ('LocationMind', 'Oct 2025–Jun 2026', 'Software Engineer', 'ソフトウェアエンジニア', 'Built geospatial pipelines on AWS EC2. Rewrote a Python PBF processing step in Rust, improving memory locality and making that step approximately 10× faster.', 'AWS EC2上で地理空間データの処理基盤を開発。PBF処理をPythonからRustに書き換え、メモリアクセスの局所性を改善し、この工程を約10倍に高速化。'),
 ('IJ Bridge', 'Sep 2024–Sep 2025', 'Software / Test Engineer', 'ソフトウェア・テストエンジニア', 'Automated ECU test scenarios with Python and AutomationDesk, investigated CAN and diagnostic faults, and documented ROS node data flow in Linux environments.', 'PythonとAutomationDeskでECUテストを自動化。CAN通信や診断系の不具合を調査し、Linux環境でROSノード間のデータフローを文書化。'),
 ('Hitachi Construction Machinery', 'Aug 2022–Aug 2024', 'Software Engineer', 'ソフトウェアエンジニア', 'Verified hydraulic control models with MATLAB, Simulink and MIL/HIL tests. Combined SQL extraction and Python analysis into one workflow, doubling analysis efficiency.', 'MATLAB・SimulinkとMIL/HIL試験で油圧制御モデルを検証。SQLによる抽出とPythonでの解析を統合し、分析効率を2倍に改善。'),
 ('Kashiwa Tech', 'Apr 2020–Jul 2022', 'Design Engineer', '設計エンジニア', 'Calculated flow and pressure loss and prepared marine fire-suppression piping specifications for 25 large vessels.', '大型船25隻の消火配管について流量・圧力損失を計算し、仕様書を作成。')]
projects = [
 ('Omamoris', 'ETHGlobal Tokyo 2026 · Finalist', 'Led the team building a payment-security prototype that lets a user specify what an AI agent may buy and how much it may spend.', '購入目的と予算を利用者が指定できるAI決済セキュリティの試作をチームリードとして担当。', 'https://ethglobal.com/showcase/omamoris-rn3nc','Event showcase','作品紹介'),
 ('Rent2Own', 'Solidity / Next.js', 'An NFT rental platform with an option to take ownership. The project won a Taiko Grant Factory award.', 'NFTを借りた後に所有権を取得できるプラットフォーム。Taiko Grant Factoryで受賞。','https://github.com/muhammadaus/Rent2Own','Source code','ソースコード'),
 ('ShortcutSC', 'React / Web3.js / JSON-RPC', 'A browser interface for interacting with EVM smart contracts without building a custom frontend for each contract.', 'コントラクトごとに専用画面を作らずにEVMスマートコントラクトを操作できるWebインターフェース。','https://shortcut-sc-nextjs.vercel.app/','Live demo','デモ')]
for ja in (False, True):
 def t(en, jp): return jp if ja else en
 def link(url, label): return f'<a href="{escape(url)}">{escape(label)}</a>'
 exp=''.join(f'<article class="job"><div><small>{date}</small><h3>{co}</h3></div><div><b>{t(role,jrole)}</b><p>{t(text,jtext)}</p></div></article>' for co,date,role,jrole,text,jtext in jobs)
 cards=''.join(f'<article class="card"><small>{stack}</small><h3>{name}</h3><p>{t(text,jtext)}</p>{link(url,t(label,jlabel)+" · "+name)}</article>' for name,stack,text,jtext,url,label,jlabel in projects)
 role=t('Software engineer · Python, data & systems','ソフトウェアエンジニア｜Python・データ処理・制御システム')
 intro=t('I build and debug software that works with physical-world data: audio streams at Nissan, road networks at LocationMind and hydraulic control signals at Hitachi Construction Machinery.', '日産自動車では音声ストリーム、LocationMindでは道路網、日立建機では油圧制御信号を扱ってきました。実機から届くデータをもとに、ソフトウェアを開発し、不具合の原因を調べています。')
 experience=t('Experience','職歴'); work=t('Selected projects','開発実績'); contact=t('Contact','連絡先'); lang=t('en','ja'); other=link(t('index_ja.html','index.html'),t('日本語','English'))
 email=link('mailto:aushijri@icloud.com','aushijri@icloud.com'); linkedin=link('https://www.linkedin.com/in/muhammad-aus-hijri-bin-ramle-102a571b7/','LinkedIn'); github=link('https://github.com/muhammadaus','GitHub')
 page=f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Muhammad Aus Hijri | {role}</title><meta name="description" content="{intro}"><link rel="stylesheet" href="css/recruiter.css"></head><body>
<a class="skip" href="#home">{t('Skip to content','本文へ')}</a><header><b>MAH / {t('Engineering','エンジニアリング')}</b><nav>{link('#experience',experience)} {link('#projects',work)} {link('#contact',contact)} {other}</nav></header>
<main id="home" tabindex="-1"><section class="hero"><small>{role}</small><h1>Muhammad Aus Hijri</h1><p>{intro}</p><div class="actions">{email} {github} {linkedin}</div></section>
<section id="experience"><small>01 / {t('Career','キャリア')}</small><h2>{experience}</h2>{exp}</section>
<section id="projects"><small>02 / {t('Independent work','自主開発')}</small><h2>{work}</h2><div class="grid">{cards}</div></section>
<section id="about"><small>03 / {t('Background','経歴')}</small><h2>{t('Education & qualifications','学歴・資格')}</h2><p>{t('Engineering degree, Marine Electronics and Mechanical Engineering · Tokyo University of Marine Science and Technology, 2020 (GPA 3.7).','東京海洋大学 海洋電子機械工学科卒業（2020年、GPA 3.7）。')}</p><p>Google Advanced Data Analytics Professional Certificate · 2023</p><p>{t('Japanese: JLPT N1 · English: TOEIC 975 · Malay: native','日本語：JLPT N1 ／ 英語：TOEIC 975 ／ マレー語：母語')}</p></section>
<section id="blog"><small>04 / {t('Writing','技術記事')}</small><h2>{t('Engineering notes','技術ノート')}</h2>{link(t('spatial-locality-blog.html','spatial-locality-blog-ja.html'),t('Performance debugging: spatial locality before tools','性能改善：ツールの前に空間局所性を考える'))}<p>{link('agents-blog.html',t('Autonomous agents: from Claude Code to self-running systems','自律エージェントとClaude Code（英語）'))}</p></section>
<footer id="contact"><h2>{contact}</h2><div class="actions">{email} {linkedin} {github}</div></footer></main></body></html>'''
 (ROOT/t('index.html','index_ja.html')).write_text(page+'\n', encoding='utf-8')
