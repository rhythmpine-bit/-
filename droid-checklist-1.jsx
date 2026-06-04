コンテンツはユーザーが作成したもので、未検証です。
import { useState, useCallback, useMemo, memo } from "react";

const TIERS = ["デフォルト","ゴールド","ダイヤモンド","レインボー","ベスカー"];
const TIER_MULT = {"デフォルト":1,"ゴールド":2,"ダイヤモンド":4,"レインボー":8,"ベスカー":16};
const TIER_COLOR = {"デフォルト":"#d1d5db","ゴールド":"#fbbf24","ダイヤモンド":"#38bdf8","レインボー":"#f472b6","ベスカー":"#c084fc"};
const TIER_FILTER = {
  "デフォルト": { fill:"#c8b89a", accent:"#a89070", shine:"#e8d8c0" },
  "ゴールド":   { fill:"#f59e0b", accent:"#d97706", shine:"#fde68a" },
  "ダイヤモンド":{ fill:"#38bdf8", accent:"#0284c7", shine:"#bae6fd" },
  "レインボー": { fill:"#f472b6", accent:"#a855f7", shine:"#fbcfe8" },
  "ベスカー":   { fill:"#c084fc", accent:"#7c3aed", shine:"#e9d5ff" },
};
const RARITY_ORDER = ["コモン","レア","エピック","レジェンド","アイコニック"];
const RARITY_COLOR = {"コモン":"#9ca3af","レア":"#22d3ee","エピック":"#a855f7","レジェンド":"#f97316","アイコニック":"#facc15"};

const RAINBOW_GRAD_ID = "global_rainbow_grad";

function RainbowGradDef() {
  return (
    <svg width="0" height="0" style={{position:"absolute"}}>
      <defs>
        <linearGradient id={RAINBOW_GRAD_ID} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f472b6"/>
          <stop offset="25%" stopColor="#fbbf24"/>
          <stop offset="50%" stopColor="#34d399"/>
          <stop offset="75%" stopColor="#38bdf8"/>
          <stop offset="100%" stopColor="#a78bfa"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

function makeSVG(id, size, f, a, s, rf, ra) {
  const icons = {
    mouse: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="8" y="18" width="40" height="24" rx="3" fill={rf}/><rect x="12" y="22" width="32" height="4" rx="1" fill={ra}/><rect x="16" y="28" width="6" height="6" rx="1" fill={s}/><rect x="34" y="28" width="6" height="6" rx="1" fill={s}/><rect x="6" y="38" width="8" height="6" rx="2" fill={ra}/><rect x="42" y="38" width="8" height="6" rx="2" fill={ra}/><line x1="10" y1="18" x2="10" y2="12" stroke={ra} strokeWidth="2"/><circle cx="10" cy="11" r="2" fill={s}/></svg>,
    pit: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="10" rx="7" ry="7" fill={rf}/><circle cx="25" cy="9" r="2" fill={s}/><rect x="22" y="17" width="12" height="18" rx="2" fill={rf}/><rect x="24" y="20" width="8" height="3" rx="1" fill={ra}/><line x1="22" y1="20" x2="14" y2="28" stroke={rf} strokeWidth="3" strokeLinecap="round"/><line x1="34" y1="20" x2="42" y2="28" stroke={rf} strokeWidth="3" strokeLinecap="round"/><line x1="25" y1="35" x2="22" y2="48" stroke={rf} strokeWidth="3" strokeLinecap="round"/><line x1="31" y1="35" x2="34" y2="48" stroke={rf} strokeWidth="3" strokeLinecap="round"/></svg>,
    gonk: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="12" y="14" width="32" height="28" rx="4" fill={rf}/><rect x="18" y="10" width="20" height="8" rx="3" fill={ra}/><circle cx="22" cy="22" r="4" fill={s}/><circle cx="34" cy="22" r="4" fill={s}/><rect x="17" y="30" width="8" height="4" rx="1" fill={ra}/><rect x="31" y="30" width="8" height="4" rx="1" fill={ra}/><rect x="18" y="42" width="8" height="6" rx="2" fill={ra}/><rect x="30" y="42" width="8" height="6" rx="2" fill={ra}/></svg>,
    cb: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="20" rx="10" ry="7" fill={rf}/><circle cx="28" cy="32" r="16" fill={rf}/><circle cx="28" cy="32" r="10" fill={ra}/><circle cx="28" cy="32" r="5" fill={s}/><circle cx="22" cy="18" r="3" fill={s}/><line x1="28" y1="8" x2="28" y2="4" stroke={ra} strokeWidth="2"/><circle cx="28" cy="3" r="2" fill={s}/></svg>,
    r3: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="16" rx="12" ry="10" fill={rf}/><rect x="16" y="24" width="24" height="18" rx="3" fill={rf}/><circle cx="22" cy="16" r="3" fill={s}/><rect x="20" y="28" width="16" height="4" rx="1" fill={ra}/><rect x="22" y="34" width="12" height="3" rx="1" fill={ra}/><rect x="18" y="42" width="6" height="7" rx="2" fill={ra}/><rect x="32" y="42" width="6" height="7" rx="2" fill={ra}/><rect x="25" y="42" width="6" height="5" rx="2" fill={rf}/></svg>,
    r5: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="16" y="8" width="24" height="18" rx="3" fill={rf}/><rect x="20" y="12" width="8" height="6" rx="1" fill={s}/><rect x="30" y="12" width="6" height="6" rx="1" fill={ra}/><rect x="16" y="26" width="24" height="16" rx="2" fill={rf}/><rect x="20" y="30" width="16" height="4" rx="1" fill={ra}/><rect x="18" y="42" width="6" height="7" rx="2" fill={ra}/><rect x="32" y="42" width="6" height="7" rx="2" fill={ra}/><rect x="25" y="42" width="6" height="5" rx="2" fill={rf}/></svg>,
    r8: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="14" rx="12" ry="11" fill={rf}/><circle cx="24" cy="13" r="4" fill={s}/><circle cx="33" cy="12" r="2.5" fill={s}/><rect x="15" y="24" width="26" height="18" rx="3" fill={rf}/><rect x="19" y="28" width="18" height="5" rx="2" fill={ra}/><rect x="19" y="35" width="10" height="3" rx="1" fill={ra}/><rect x="17" y="42" width="7" height="8" rx="2" fill={ra}/><rect x="32" y="42" width="7" height="8" rx="2" fill={ra}/><rect x="25" y="42" width="6" height="6" rx="2" fill={rf}/></svg>,
    impp: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="20" r="16" fill={rf}/><circle cx="22" cy="16" r="4" fill={s}/><circle cx="32" cy="18" r="3" fill={s}/><ellipse cx="28" cy="24" rx="6" ry="3" fill={ra}/><line x1="20" y1="34" x2="14" y2="48" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><line x1="28" y1="36" x2="28" y2="50" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><line x1="36" y1="34" x2="42" y2="48" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><circle cx="14" cy="49" r="2" fill={ra}/><circle cx="28" cy="51" r="2" fill={ra}/><circle cx="42" cy="49" r="2" fill={ra}/></svg>,
    b1bat: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="9" rx="6" ry="6" fill={rf}/><circle cx="25" cy="8" r="2" fill={s}/><line x1="28" y1="15" x2="28" y2="26" stroke={rf} strokeWidth="3"/><line x1="28" y1="18" x2="16" y2="26" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><line x1="28" y1="18" x2="40" y2="26" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><ellipse cx="28" cy="28" rx="6" ry="4" fill={rf}/><line x1="25" y1="32" x2="22" y2="48" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><line x1="31" y1="32" x2="34" y2="48" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><rect x="20" y="24" width="4" height="2" rx="1" fill={ra}/><rect x="32" y="24" width="4" height="2" rx="1" fill={ra}/></svg>,
    drk1: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="24" r="16" fill={rf}/><circle cx="22" cy="20" r="5" fill={s}/><circle cx="34" cy="22" r="3" fill={s}/><line x1="28" y1="8" x2="28" y2="2" stroke={ra} strokeWidth="2"/><circle cx="28" cy="2" r="2" fill={s}/><line x1="18" y1="38" x2="12" y2="50" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><line x1="28" y1="40" x2="28" y2="52" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><line x1="38" y1="38" x2="44" y2="50" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/></svg>,
    id10: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="28" r="14" fill={rf}/><circle cx="22" cy="24" r="4" fill={s}/><circle cx="32" cy="26" r="3" fill={s}/><line x1="20" y1="16" x2="16" y2="8" stroke={ra} strokeWidth="2"/><line x1="28" y1="14" x2="28" y2="6" stroke={ra} strokeWidth="2"/><line x1="36" y1="16" x2="40" y2="8" stroke={ra} strokeWidth="2"/><circle cx="16" cy="7" r="2" fill={s}/><circle cx="28" cy="5" r="2" fill={s}/><circle cx="40" cy="7" r="2" fill={s}/><line x1="20" y1="40" x2="14" y2="50" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><line x1="36" y1="40" x2="42" y2="50" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/></svg>,
    bdx: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="14" y="8" width="28" height="20" rx="6" fill={rf}/><circle cx="22" cy="16" r="5" fill={s}/><circle cx="34" cy="16" r="5" fill={s}/><rect x="18" y="28" width="20" height="12" rx="3" fill={rf}/><rect x="22" y="31" width="12" height="3" rx="1" fill={ra}/><line x1="22" y1="40" x2="18" y2="52" stroke={rf} strokeWidth="4" strokeLinecap="round"/><line x1="34" y1="40" x2="38" y2="52" stroke={rf} strokeWidth="4" strokeLinecap="round"/></svg>,
    arg: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="28" rx="20" ry="10" fill={rf}/><ellipse cx="28" cy="26" rx="14" ry="7" fill={ra}/><circle cx="28" cy="24" r="5" fill={s}/><rect x="10" y="34" width="10" height="6" rx="2" fill={ra}/><rect x="36" y="34" width="10" height="6" rx="2" fill={ra}/><line x1="14" y1="40" x2="10" y2="50" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><line x1="42" y1="40" x2="46" y2="50" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/></svg>,
    senate: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="28" rx="22" ry="8" fill={rf}/><ellipse cx="28" cy="24" rx="16" ry="6" fill={ra}/><circle cx="22" cy="22" r="5" fill={s}/><circle cx="34" cy="22" r="5" fill={s}/><line x1="16" y1="34" x2="10" y2="46" stroke={rf} strokeWidth="2" strokeLinecap="round"/><line x1="28" y1="36" x2="28" y2="50" stroke={rf} strokeWidth="2" strokeLinecap="round"/><line x1="40" y1="34" x2="46" y2="46" stroke={rf} strokeWidth="2" strokeLinecap="round"/><circle cx="10" cy="47" r="2" fill={ra}/><circle cx="28" cy="51" r="2" fill={ra}/><circle cx="46" cy="47" r="2" fill={ra}/></svg>,
    bu4d: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="16" y="10" width="24" height="16" rx="8" fill={rf}/><circle cx="22" cy="18" r="4" fill={s}/><rect x="12" y="26" width="32" height="18" rx="4" fill={rf}/><rect x="16" y="30" width="24" height="5" rx="2" fill={ra}/><rect x="16" y="37" width="10" height="3" rx="1" fill={ra}/><rect x="14" y="44" width="10" height="6" rx="3" fill={ra}/><rect x="32" y="44" width="10" height="6" rx="3" fill={ra}/></svg>,
    balcore: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="28" rx="22" ry="6" fill={ra} opacity="0.5"/><circle cx="28" cy="28" r="14" fill={rf}/><circle cx="22" cy="24" r="5" fill={s}/><circle cx="32" cy="26" r="3" fill={s}/><line x1="20" y1="40" x2="14" y2="52" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><line x1="36" y1="40" x2="42" y2="52" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/></svg>,
    rollr: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="30" r="18" fill={rf}/><rect x="18" y="14" width="20" height="10" rx="5" fill={rf}/><circle cx="22" cy="26" r="5" fill={s}/><circle cx="34" cy="28" r="4" fill={s}/><circle cx="28" cy="36" r="3" fill={ra}/></svg>,
    tbb: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="18" rx="12" ry="9" fill={rf}/><circle cx="22" cy="15" r="4" fill={s}/><circle cx="28" cy="32" r="18" fill={rf}/><circle cx="28" cy="32" r="11" fill={ra}/><circle cx="28" cy="32" r="5" fill={s}/><line x1="28" y1="6" x2="28" y2="2" stroke={ra} strokeWidth="2"/><circle cx="28" cy="1" r="2" fill={s}/></svg>,
    alt: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="16" rx="12" ry="10" fill={rf}/><circle cx="22" cy="14" r="4" fill={s}/><circle cx="33" cy="15" r="3" fill={s}/><rect x="14" y="24" width="28" height="16" rx="5" fill={rf}/><rect x="18" y="28" width="20" height="4" rx="2" fill={ra}/><rect x="16" y="40" width="10" height="8" rx="3" fill={ra}/><rect x="30" y="40" width="10" height="8" rx="3" fill={ra}/></svg>,
    r4: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="14" rx="13" ry="11" fill={rf}/><circle cx="22" cy="13" r="4" fill={s}/><rect x="14" y="24" width="28" height="16" rx="3" fill={rf}/><rect x="18" y="28" width="20" height="4" rx="1" fill={ra}/><rect x="22" y="34" width="12" height="3" rx="1" fill={ra}/><rect x="16" y="40" width="7" height="9" rx="2" fill={ra}/><rect x="33" y="40" width="7" height="9" rx="2" fill={ra}/><rect x="24" y="40" width="8" height="7" rx="2" fill={rf}/></svg>,
    r9: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="13" rx="14" ry="12" fill={rf}/><circle cx="21" cy="12" r="5" fill={s}/><circle cx="34" cy="13" r="3" fill={s}/><rect x="13" y="24" width="30" height="18" rx="3" fill={rf}/><rect x="17" y="28" width="22" height="5" rx="2" fill={ra}/><rect x="17" y="36" width="14" height="3" rx="1" fill={ra}/><rect x="14" y="42" width="8" height="8" rx="2" fill={ra}/><rect x="34" y="42" width="8" height="8" rx="2" fill={ra}/><rect x="23" y="42" width="10" height="6" rx="2" fill={rf}/></svg>,
    b1sec: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="9" rx="7" ry="7" fill={rf}/><circle cx="25" cy="8" r="2.5" fill={s}/><line x1="28" y1="16" x2="28" y2="28" stroke={rf} strokeWidth="3.5"/><line x1="28" y1="19" x2="14" y2="27" stroke={rf} strokeWidth="3" strokeLinecap="round"/><rect x="4" y="24" width="12" height="4" rx="2" fill={ra}/><line x1="28" y1="19" x2="42" y2="27" stroke={rf} strokeWidth="3" strokeLinecap="round"/><ellipse cx="28" cy="30" rx="7" ry="5" fill={rf}/><line x1="24" y1="35" x2="21" y2="50" stroke={rf} strokeWidth="3" strokeLinecap="round"/><line x1="32" y1="35" x2="35" y2="50" stroke={rf} strokeWidth="3" strokeLinecap="round"/></svg>,
    navex: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="20" rx="18" ry="10" fill={rf}/><circle cx="20" cy="18" r="5" fill={s}/><circle cx="34" cy="18" r="5" fill={s}/><rect x="22" y="28" width="12" height="8" rx="2" fill={ra}/><line x1="16" y1="28" x2="8" y2="42" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><line x1="40" y1="28" x2="48" y2="42" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><line x1="28" y1="36" x2="28" y2="52" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><circle cx="8" cy="43" r="2.5" fill={ra}/><circle cx="48" cy="43" r="2.5" fill={ra}/><circle cx="28" cy="53" r="2.5" fill={ra}/></svg>,
    vectarm: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="10" r="8" fill={rf}/><circle cx="24" cy="9" r="3" fill={s}/><rect x="24" y="18" width="8" height="16" rx="2" fill={rf}/><line x1="24" y1="22" x2="10" y2="30" stroke={rf} strokeWidth="3" strokeLinecap="round"/><line x1="32" y1="22" x2="46" y2="30" stroke={rf} strokeWidth="3" strokeLinecap="round"/><circle cx="10" cy="31" r="3" fill={ra}/><circle cx="46" cy="31" r="3" fill={ra}/><line x1="26" y1="34" x2="22" y2="50" stroke={rf} strokeWidth="3" strokeLinecap="round"/><line x1="30" y1="34" x2="34" y2="50" stroke={rf} strokeWidth="3" strokeLinecap="round"/></svg>,
    hovr: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="24" rx="22" ry="10" fill={rf}/><ellipse cx="28" cy="20" rx="16" ry="7" fill={ra}/><circle cx="20" cy="18" r="5" fill={s}/><circle cx="34" cy="20" r="4" fill={s}/><line x1="12" y1="32" x2="8" y2="46" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><line x1="28" y1="34" x2="28" y2="50" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><line x1="44" y1="32" x2="48" y2="46" stroke={rf} strokeWidth="2.5" strokeLinecap="round"/><circle cx="8" cy="47" r="2.5" fill={ra}/><circle cx="28" cy="51" r="2.5" fill={ra}/><circle cx="48" cy="47" r="2.5" fill={ra}/></svg>,
    gmech: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="12" y="10" width="32" height="20" rx="4" fill={rf}/><circle cx="20" cy="18" r="5" fill={s}/><circle cx="36" cy="18" r="5" fill={s}/><rect x="18" y="30" width="20" height="10" rx="2" fill={ra}/><line x1="16" y1="40" x2="10" y2="52" stroke={rf} strokeWidth="4" strokeLinecap="round"/><line x1="26" y1="40" x2="24" y2="52" stroke={rf} strokeWidth="4" strokeLinecap="round"/><line x1="30" y1="40" x2="32" y2="52" stroke={rf} strokeWidth="4" strokeLinecap="round"/><line x1="40" y1="40" x2="46" y2="52" stroke={rf} strokeWidth="4" strokeLinecap="round"/></svg>,
    lo: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="30" rx="22" ry="8" fill={rf}/><ellipse cx="28" cy="26" rx="16" ry="6" fill={ra}/><ellipse cx="28" cy="22" rx="10" ry="4" fill={rf}/><circle cx="28" cy="20" r="5" fill={s}/></svg>,
    ampw: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="14" y="8" width="28" height="18" rx="4" fill={rf}/><circle cx="22" cy="16" r="5" fill={s}/><rect x="22" y="26" width="12" height="12" rx="2" fill={rf}/><rect x="10" y="16" width="8" height="16" rx="3" fill={ra}/><rect x="38" y="16" width="8" height="16" rx="3" fill={ra}/><line x1="20" y1="38" x2="14" y2="52" stroke={rf} strokeWidth="5" strokeLinecap="round"/><line x1="36" y1="38" x2="42" y2="52" stroke={rf} strokeWidth="5" strokeLinecap="round"/></svg>,
    sentri: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="20" r="14" fill={rf}/><circle cx="22" cy="16" r="5" fill={s}/><circle cx="34" cy="18" r="3" fill={s}/><ellipse cx="28" cy="28" rx="8" ry="4" fill={ra}/><line x1="16" y1="32" x2="8" y2="50" stroke={rf} strokeWidth="3" strokeLinecap="round"/><line x1="28" y1="32" x2="28" y2="52" stroke={rf} strokeWidth="3" strokeLinecap="round"/><line x1="40" y1="32" x2="48" y2="50" stroke={rf} strokeWidth="3" strokeLinecap="round"/></svg>,
    optipod: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="20" rx="22" ry="14" fill={rf}/><circle cx="20" cy="16" r="5" fill={s}/><circle cx="32" cy="14" r="4" fill={s}/><circle cx="38" cy="20" r="3" fill={s}/><rect x="24" y="32" width="8" height="10" rx="2" fill={ra}/><line x1="20" y1="42" x2="14" y2="52" stroke={rf} strokeWidth="3" strokeLinecap="round"/><line x1="28" y1="42" x2="28" y2="54" stroke={rf} strokeWidth="3" strokeLinecap="round"/><line x1="36" y1="42" x2="42" y2="52" stroke={rf} strokeWidth="3" strokeLinecap="round"/></svg>,
    gunrun: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="10" rx="8" ry="8" fill={rf}/><circle cx="24" cy="9" r="3" fill={s}/><rect x="22" y="18" width="12" height="16" rx="2" fill={rf}/><rect x="8" y="20" width="16" height="5" rx="2" fill={ra}/><rect x="32" y="20" width="16" height="5" rx="2" fill={ra}/><line x1="24" y1="34" x2="20" y2="50" stroke={rf} strokeWidth="4" strokeLinecap="round"/><line x1="32" y1="34" x2="36" y2="50" stroke={rf} strokeWidth="4" strokeLinecap="round"/></svg>,
    bb: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="18" rx="12" ry="9" fill={rf}/><circle cx="22" cy="15" r="4" fill={s}/><circle cx="34" cy="16" r="3" fill={s}/><circle cx="28" cy="34" r="18" fill={rf}/><circle cx="28" cy="34" r="12" fill={ra}/><circle cx="28" cy="34" r="6" fill={s}/><line x1="34" y1="11" x2="38" y2="6" stroke={ra} strokeWidth="2"/><circle cx="39" cy="5" r="2" fill={s}/></svg>,
    r2: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="13" rx="14" ry="12" fill={rf}/><circle cx="20" cy="12" r="5" fill={s}/><circle cx="34" cy="11" r="3" fill={s}/><rect x="12" y="24" width="32" height="20" rx="3" fill={rf}/><rect x="16" y="28" width="24" height="6" rx="2" fill={ra}/><rect x="16" y="36" width="16" height="4" rx="1" fill={ra}/><rect x="13" y="44" width="9" height="8" rx="2" fill={ra}/><rect x="34" y="44" width="9" height="8" rx="2" fill={ra}/><rect x="23" y="44" width="10" height="6" rx="2" fill={rf}/></svg>,
    r6: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="13" rx="13" ry="11" fill={rf}/><circle cx="21" cy="12" r="4" fill={s}/><circle cx="33" cy="12" r="3" fill={s}/><rect x="14" y="23" width="28" height="18" rx="3" fill={rf}/><rect x="18" y="27" width="20" height="5" rx="2" fill={ra}/><rect x="18" y="34" width="14" height="3" rx="1" fill={ra}/><rect x="15" y="41" width="8" height="9" rx="2" fill={ra}/><rect x="33" y="41" width="8" height="9" rx="2" fill={ra}/><rect x="24" y="41" width="8" height="7" rx="2" fill={rf}/></svg>,
    trakr: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="10" y="22" width="36" height="20" rx="4" fill={rf}/><rect x="14" y="26" width="28" height="8" rx="2" fill={ra}/><circle cx="18" cy="30" r="4" fill={s}/><circle cx="38" cy="30" r="4" fill={s}/><rect x="16" y="14" width="24" height="12" rx="3" fill={rf}/><circle cx="28" cy="18" r="5" fill={s}/><ellipse cx="16" cy="40" rx="8" ry="5" fill={ra}/><ellipse cx="40" cy="40" rx="8" ry="5" fill={ra}/></svg>,
    orbw: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="24" r="16" fill={rf}/><circle cx="22" cy="20" r="6" fill={s}/><circle cx="34" cy="22" r="4" fill={s}/><line x1="22" y1="40" x2="16" y2="54" stroke={rf} strokeWidth="3" strokeLinecap="round"/><line x1="34" y1="40" x2="40" y2="54" stroke={rf} strokeWidth="3" strokeLinecap="round"/><circle cx="16" cy="54" r="3" fill={ra}/><circle cx="40" cy="54" r="3" fill={ra}/></svg>,
    utiltec: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="14" y="14" width="28" height="14" rx="6" fill={rf}/><circle cx="22" cy="20" r="5" fill={s}/><rect x="10" y="26" width="36" height="16" rx="4" fill={rf}/><rect x="14" y="30" width="28" height="5" rx="2" fill={ra}/><rect x="14" y="37" width="12" height="3" rx="1" fill={ra}/><line x1="28" y1="14" x2="28" y2="8" stroke={ra} strokeWidth="2"/><circle cx="28" cy="7" r="3" fill={s}/><rect x="14" y="42" width="28" height="6" rx="3" fill={ra}/></svg>,
    b1h: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="9" rx="8" ry="8" fill={rf}/><circle cx="24" cy="8" r="3" fill={s}/><line x1="28" y1="17" x2="28" y2="30" stroke={rf} strokeWidth="4"/><rect x="8" y="20" width="18" height="8" rx="3" fill={ra}/><rect x="30" y="20" width="18" height="8" rx="3" fill={ra}/><ellipse cx="28" cy="32" rx="8" ry="5" fill={rf}/><line x1="23" y1="37" x2="18" y2="52" stroke={rf} strokeWidth="4" strokeLinecap="round"/><line x1="33" y1="37" x2="38" y2="52" stroke={rf} strokeWidth="4" strokeLinecap="round"/></svg>,
    b2sup: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="10" r="9" fill={rf}/><circle cx="23" cy="9" r="3.5" fill={s}/><rect x="18" y="19" width="20" height="20" rx="4" fill={rf}/><rect x="6" y="20" width="14" height="7" rx="3" fill={ra}/><rect x="36" y="20" width="14" height="7" rx="3" fill={ra}/><rect x="22" y="25" width="12" height="8" rx="2" fill={ra}/><line x1="23" y1="39" x2="18" y2="54" stroke={rf} strokeWidth="5" strokeLinecap="round"/><line x1="33" y1="39" x2="38" y2="54" stroke={rf} strokeWidth="5" strokeLinecap="round"/></svg>,
    b2h: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="10" r="9" fill={rf}/><circle cx="23" cy="9" r="3.5" fill={s}/><rect x="16" y="19" width="24" height="22" rx="4" fill={rf}/><rect x="4" y="20" width="14" height="9" rx="3" fill={ra}/><rect x="38" y="20" width="14" height="9" rx="3" fill={ra}/><rect x="20" y="26" width="16" height="8" rx="2" fill={ra}/><line x1="22" y1="41" x2="16" y2="54" stroke={rf} strokeWidth="5" strokeLinecap="round"/><line x1="34" y1="41" x2="40" y2="54" stroke={rf} strokeWidth="5" strokeLinecap="round"/></svg>,
    stkorb: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="28" r="16" fill={rf}/><circle cx="22" cy="24" r="5" fill={s}/><circle cx="34" cy="26" r="3" fill={s}/><rect x="4" y="24" width="14" height="5" rx="2" fill={ra}/><rect x="38" y="24" width="14" height="5" rx="2" fill={ra}/><line x1="28" y1="12" x2="28" y2="6" stroke={ra} strokeWidth="2.5"/><circle cx="28" cy="5" r="2.5" fill={s}/><line x1="20" y1="42" x2="14" y2="52" stroke={rf} strokeWidth="3" strokeLinecap="round"/><line x1="36" y1="42" x2="42" y2="52" stroke={rf} strokeWidth="3" strokeLinecap="round"/></svg>,
    haulr: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="10" y="8" width="36" height="24" rx="5" fill={rf}/><circle cx="20" cy="18" r="6" fill={s}/><circle cx="36" cy="18" r="6" fill={s}/><rect x="16" y="30" width="24" height="10" rx="3" fill={ra}/><rect x="10" y="40" width="36" height="8" rx="4" fill={ra}/><rect x="14" y="30" width="4" height="4" rx="1" fill={s}/><rect x="38" y="30" width="4" height="4" rx="1" fill={s}/></svg>,
    lngs: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="10" r="8" fill={rf}/><circle cx="24" cy="9" r="3" fill={s}/><rect x="24" y="18" width="8" height="20" rx="2" fill={rf}/><rect x="8" y="22" width="20" height="4" rx="2" fill={ra}/><rect x="4" y="22" width="6" height="2" rx="1" fill={s}/><line x1="26" y1="38" x2="22" y2="54" stroke={rf} strokeWidth="3.5" strokeLinecap="round"/><line x1="30" y1="38" x2="34" y2="54" stroke={rf} strokeWidth="3.5" strokeLinecap="round"/></svg>,
    protor: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="6" y="20" width="44" height="22" rx="5" fill={rf}/><rect x="10" y="24" width="36" height="10" rx="3" fill={ra}/><circle cx="16" cy="28" r="4" fill={s}/><circle cx="40" cy="28" r="4" fill={s}/><rect x="14" y="14" width="28" height="10" rx="4" fill={rf}/><rect x="20" y="16" width="12" height="6" rx="2" fill={ra}/><ellipse cx="14" cy="42" rx="10" ry="6" fill={ra}/><ellipse cx="42" cy="42" rx="10" ry="6" fill={ra}/></svg>,
    mechad: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="12" y="6" width="32" height="22" rx="4" fill={rf}/><circle cx="20" cy="16" r="5" fill={s}/><circle cx="36" cy="16" r="5" fill={s}/><rect x="18" y="26" width="20" height="10" rx="2" fill={ra}/><line x1="24" y1="36" x2="18" y2="48" stroke={rf} strokeWidth="5" strokeLinecap="round"/><line x1="32" y1="36" x2="38" y2="48" stroke={rf} strokeWidth="5" strokeLinecap="round"/><rect x="12" y="46" width="10" height="6" rx="2" fill={ra}/><rect x="34" y="46" width="10" height="6" rx="2" fill={ra}/></svg>,
    monow: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="16" r="14" fill={rf}/><circle cx="22" cy="13" r="5" fill={s}/><circle cx="34" cy="14" r="3" fill={s}/><rect x="24" y="30" width="8" height="24" rx="4" fill={rf}/><ellipse cx="28" cy="54" rx="12" ry="4" fill={ra}/></svg>,
    bb9: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="16" rx="13" ry="10" fill={rf}/><circle cx="21" cy="14" r="4" fill={s}/><circle cx="33" cy="13" r="3" fill={s}/><circle cx="28" cy="34" r="19" fill={rf}/><circle cx="28" cy="34" r="13" fill={ra}/><circle cx="28" cy="34" r="7" fill={s}/><line x1="35" y1="8" x2="40" y2="3" stroke={ra} strokeWidth="2.5"/><circle cx="41" cy="2" r="2.5" fill={s}/></svg>,
    r7: <svg viewBox="0 0 56 56" width={size} height={size}><ellipse cx="28" cy="12" rx="15" ry="12" fill={rf}/><circle cx="20" cy="11" r="6" fill={s}/><circle cx="35" cy="11" r="4" fill={s}/><rect x="11" y="23" width="34" height="20" rx="4" fill={rf}/><rect x="15" y="27" width="26" height="7" rx="3" fill={ra}/><rect x="15" y="36" width="18" height="4" rx="2" fill={ra}/><rect x="12" y="43" width="10" height="9" rx="3" fill={ra}/><rect x="34" y="43" width="10" height="9" rx="3" fill={ra}/><rect x="22" y="43" width="12" height="7" rx="3" fill={rf}/></svg>,
    b2rp: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="10" r="10" fill={rf}/><circle cx="22" cy="9" r="4" fill={s}/><rect x="16" y="20" width="24" height="24" rx="5" fill={rf}/><rect x="4" y="22" width="14" height="10" rx="4" fill={ra}/><rect x="38" y="22" width="14" height="10" rx="4" fill={ra}/><rect x="20" y="28" width="16" height="10" rx="3" fill={ra}/><line x1="22" y1="44" x2="16" y2="54" stroke={rf} strokeWidth="5" strokeLinecap="round"/><line x1="34" y1="44" x2="40" y2="54" stroke={rf} strokeWidth="5" strokeLinecap="round"/></svg>,
    cyclogr: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="24" r="18" fill={rf}/><circle cx="28" cy="24" r="12" fill={ra}/><circle cx="28" cy="24" r="6" fill={s}/><circle cx="28" cy="24" r="2" fill={rf}/><line x1="28" y1="6" x2="28" y2="2" stroke={ra} strokeWidth="2.5"/><circle cx="28" cy="1" r="2.5" fill={s}/><line x1="18" y1="40" x2="12" y2="52" stroke={rf} strokeWidth="3" strokeLinecap="round"/><line x1="38" y1="40" x2="44" y2="52" stroke={rf} strokeWidth="3" strokeLinecap="round"/></svg>,
    optistr: <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="22" r="16" fill={rf}/><circle cx="20" cy="18" r="6" fill={s}/><circle cx="34" cy="20" r="4" fill={s}/><rect x="4" y="20" width="16" height="5" rx="2.5" fill={ra}/><rect x="36" y="20" width="16" height="5" rx="2.5" fill={ra}/><rect x="24" y="38" width="8" height="16" rx="4" fill={rf}/><ellipse cx="28" cy="54" rx="14" ry="4" fill={ra}/></svg>,
    ico1: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="16" y="20" width="24" height="18" rx="4" fill="#374151"/><rect x="22" y="16" width="12" height="8" rx="2" fill="#374151"/><rect x="26" y="14" width="4" height="4" fill="#374151"/><circle cx="28" cy="26" r="4" fill="#4b5563"/><rect x="26" y="30" width="4" height="6" rx="1" fill="#4b5563"/></svg>,
    ico2: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="16" y="20" width="24" height="18" rx="4" fill="#374151"/><rect x="22" y="16" width="12" height="8" rx="2" fill="#374151"/><rect x="26" y="14" width="4" height="4" fill="#374151"/><circle cx="28" cy="26" r="4" fill="#4b5563"/><rect x="26" y="30" width="4" height="6" rx="1" fill="#4b5563"/></svg>,
    ico3: <svg viewBox="0 0 56 56" width={size} height={size}><rect x="16" y="20" width="24" height="18" rx="4" fill="#374151"/><rect x="22" y="16" width="12" height="8" rx="2" fill="#374151"/><rect x="26" y="14" width="4" height="4" fill="#374151"/><circle cx="28" cy="26" r="4" fill="#4b5563"/><rect x="26" y="30" width="4" height="6" rx="1" fill="#4b5563"/></svg>,
  };
  return icons[id] || <svg viewBox="0 0 56 56" width={size} height={size}><circle cx="28" cy="28" r="20" fill={rf}/><circle cx="22" cy="24" r="5" fill={s}/><circle cx="34" cy="26" r="4" fill={s}/></svg>;
}

const DroidSVG = memo(({ id, tier, size = 56 }) => {
  const c = TIER_FILTER[tier] || TIER_FILTER["デフォルト"];
  const isRainbow = tier === "レインボー";
  const rf = isRainbow ? `url(#${RAINBOW_GRAD_ID})` : c.fill;
  const ra = isRainbow ? `url(#${RAINBOW_GRAD_ID})` : c.accent;
  return makeSVG(id, size, c.fill, c.accent, c.shine, rf, ra);
});

const DROIDS = [
  {id:"mouse",   name:"MOUSE",          rarity:"コモン",      cps:1  },
  {id:"pit",     name:"PIT",            rarity:"コモン",      cps:2  },
  {id:"gonk",    name:"GONK",           rarity:"コモン",      cps:3  },
  {id:"cb",      name:"CB",             rarity:"コモン",      cps:4  },
  {id:"r3",      name:"R3",             rarity:"コモン",      cps:5  },
  {id:"r5",      name:"R5",             rarity:"コモン",      cps:6  },
  {id:"r8",      name:"R8",             rarity:"コモン",      cps:7  },
  {id:"impp",    name:"IMPERIAL PROBE", rarity:"コモン",      cps:8  },
  {id:"b1bat",   name:"B1 BATTLE",      rarity:"コモン",      cps:9  },
  {id:"drk1",    name:"DRK-1 PROBE",    rarity:"コモン",      cps:10 },
  {id:"id10",    name:"ID10",           rarity:"コモン",      cps:11 },
  {id:"bdx",     name:"BDX EXPLORER",   rarity:"レア",        cps:20 },
  {id:"arg",     name:"ARG",            rarity:"レア",        cps:22 },
  {id:"senate",  name:"SENATE HOVERCAM",rarity:"レア",        cps:24 },
  {id:"bu4d",    name:"B-U4D",          rarity:"レア",        cps:26 },
  {id:"balcore", name:"BAL-CORE",       rarity:"レア",        cps:28 },
  {id:"rollr",   name:"ROLL-R",         rarity:"レア",        cps:30 },
  {id:"tbb",     name:"2BB",            rarity:"レア",        cps:32 },
  {id:"alt",     name:"A-LT",           rarity:"レア",        cps:34 },
  {id:"r4",      name:"R4",             rarity:"レア",        cps:36 },
  {id:"r9",      name:"R9",             rarity:"レア",        cps:38 },
  {id:"b1sec",   name:"B1 SECURITY",    rarity:"レア",        cps:40 },
  {id:"navex",   name:"NAV-EX",         rarity:"レア",        cps:42 },
  {id:"vectarm", name:"VECT-ARM",       rarity:"レア",        cps:44 },
  {id:"hovr",    name:"HOV-R",          rarity:"レア",        cps:46 },
  {id:"gmech",   name:"GROUNDMECH",     rarity:"エピック",    cps:80 },
  {id:"lo",      name:"LO",             rarity:"エピック",    cps:85 },
  {id:"ampw",    name:"AMP WALKER",     rarity:"エピック",    cps:90 },
  {id:"sentri",  name:"SEN-TRI",        rarity:"エピック",    cps:95 },
  {id:"optipod", name:"OPTI-POD",       rarity:"エピック",    cps:100},
  {id:"gunrun",  name:"GUNRUNNER",      rarity:"エピック",    cps:105},
  {id:"bb",      name:"BB",             rarity:"エピック",    cps:110},
  {id:"r2",      name:"R2",             rarity:"エピック",    cps:115},
  {id:"r6",      name:"R6",             rarity:"エピック",    cps:120},
  {id:"trakr",   name:"TRAK-R",         rarity:"エピック",    cps:125},
  {id:"orbw",    name:"ORB-WALKER",     rarity:"エピック",    cps:130},
  {id:"utiltec", name:"UTIL-TEC",       rarity:"エピック",    cps:135},
  {id:"b1h",     name:"B1 HEAVY",       rarity:"エピック",    cps:140},
  {id:"b2sup",   name:"B2 SUPER",       rarity:"エピック",    cps:145},
  {id:"b2h",     name:"B2 HEAVY",       rarity:"エピック",    cps:150},
  {id:"stkorb",  name:"STRIKE-ORB",     rarity:"エピック",    cps:160},
  {id:"haulr",   name:"HAUL-R",         rarity:"エピック",    cps:170},
  {id:"lngs",    name:"LNG-SHOT",       rarity:"エピック",    cps:180},
  {id:"protor",  name:"PROTO-ROLLER",   rarity:"レジェンド",  cps:350},
  {id:"mechad",  name:"MECHA-DROID",    rarity:"レジェンド",  cps:380},
  {id:"monow",   name:"MONO-WLKR",      rarity:"レジェンド",  cps:410},
  {id:"bb9",     name:"BB9",            rarity:"レジェンド",  cps:440},
  {id:"r7",      name:"R7",             rarity:"レジェンド",  cps:470},
  {id:"b2rp",    name:"B2-RP",          rarity:"レジェンド",  cps:500},
  {id:"cyclogr", name:"CYCLO-GRAV",     rarity:"レジェンド",  cps:530},
  {id:"optistr", name:"OPTI-STRK",      rarity:"レジェンド",  cps:560},
  {id:"ico1",    name:"BB-8",           rarity:"アイコニック",cps:1000},
  {id:"ico2",    name:"MISTER BONES",   rarity:"アイコニック",cps:1100},
  {id:"ico3",    name:"IG-11 MARSHAL",  rarity:"アイコニック",cps:1200},
];

const REBIRTHS = [
  {level:1,  cred:"10K",   ds:[{n:"MOUSE",t:"デフォルト"},{n:"PIT",t:"デフォルト"},{n:"GONK",t:"デフォルト"}]},
  {level:2,  cred:"150K",  ds:[{n:"BDX EXPLORER",t:"デフォルト"},{n:"2BB",t:"デフォルト"},{n:"ARG",t:"デフォルト"}]},
  {level:3,  cred:"975K",  ds:[{n:"A-LT",t:"デフォルト"},{n:"B-U4D",t:"デフォルト"},{n:"R9",t:"ゴールド"}]},
  {level:4,  cred:"2.95M", ds:[{n:"ARG",t:"ゴールド"},{n:"B1 SECURITY",t:"ゴールド"},{n:"GROUNDMECH",t:"デフォルト"}]},
  {level:5,  cred:"5.35M", ds:[{n:"B-U4D",t:"ゴールド"},{n:"HOV-R",t:"ゴールド"},{n:"R9",t:"ダイヤモンド"}]},
  {level:6,  cred:"9.85M", ds:[{n:"GROUNDMECH",t:"ゴールド"},{n:"ARG",t:"ダイヤモンド"},{n:"A-LT",t:"ダイヤモンド"}]},
  {level:7,  cred:"14.5M", ds:[{n:"2BB",t:"ゴールド"},{n:"B1 SECURITY",t:"ダイヤモンド"},{n:"B-U4D",t:"ダイヤモンド"}]},
  {level:8,  cred:"36M",   ds:[{n:"UTIL-TEC",t:"ゴールド"},{n:"LO",t:"ゴールド"},{n:"HOV-R",t:"ダイヤモンド"}]},
  {level:9,  cred:"89M",   ds:[{n:"GROUNDMECH",t:"レインボー"},{n:"R6",t:"ゴールド"},{n:"TRAK-R",t:"ゴールド"}]},
  {level:10, cred:"220M",  ds:[{n:"LO",t:"レインボー"},{n:"HAUL-R",t:"レインボー"},{n:"STRIKE-ORB",t:"ゴールド"}]},
  {level:11, cred:"550M",  ds:[{n:"AMP WALKER",t:"レインボー"},{n:"B1 HEAVY",t:"レインボー"},{n:"BB9",t:"デフォルト"}]},
  {level:12, cred:"1.36B", ds:[{n:"PROTO-ROLLER",t:"ゴールド"},{n:"MECHA-DROID",t:"デフォルト"},{n:"MONO-WLKR",t:"デフォルト"}]},
  {level:13, cred:"3.40B", ds:[{n:"R7",t:"デフォルト"},{n:"CYCLO-GRAV",t:"デフォルト"},{n:"B2-RP",t:"デフォルト"}]},
  {level:14, cred:"8.45B", ds:[{n:"OPTI-STRK",t:"デフォルト"},{n:"MONO-WLKR",t:"ゴールド"},{n:"MECHA-DROID",t:"ゴールド"}]},
  {level:15, cred:"21B",   ds:[{n:"B2-RP",t:"ゴールド"},{n:"BB9",t:"ゴールド"},{n:"R7",t:"ゴールド"}]},
  {level:16, cred:"52B",   ds:[{n:"OPTI-STRK",t:"ゴールド"},{n:"MONO-WLKR",t:"ダイヤモンド"},{n:"PROTO-ROLLER",t:"ダイヤモンド"}]},
  {level:17, cred:"130B",  ds:[{n:"B2-RP",t:"ダイヤモンド"},{n:"CYCLO-GRAV",t:"ダイヤモンド"},{n:"MECHA-DROID",t:"ダイヤモンド"}]},
  {level:18, cred:"325B",  ds:[{n:"BB9",t:"ダイヤモンド"},{n:"R7",t:"ダイヤモンド"},{n:"MONO-WLKR",t:"レインボー"}]},
  {level:19, cred:"810B",  ds:[{n:"B2-RP",t:"レインボー"},{n:"CYCLO-GRAV",t:"レインボー"},{n:"PROTO-ROLLER",t:"レインボー"}]},
  {level:20, cred:"2T",    ds:[{n:"R7",t:"レインボー"},{n:"OPTI-STRK",t:"レインボー"},{n:"MECHA-DROID",t:"レインボー"}]},
  {level:21, cred:"3T",    bonus:{cred:"+15%",exp:"+50%"}, ds:[{n:"BB",t:"ベスカー"},{n:"ORB-WALKER",t:"ベスカー"},{n:"GROUNDMECH",t:"ベスカー"}]},
];

const SK = "droidex-v6";
const fN = n => n>=1e12?(n/1e12).toFixed(1)+"T":n>=1e9?(n/1e9).toFixed(1)+"B":n>=1e6?(n/1e6).toFixed(1)+"M":n>=1e3?(n/1e3).toFixed(1)+"K":String(n);

// LocalStorage based storage API (CodeSandbox / 通常ブラウザ用)
const storage = {
  get: (key) => { try { const v = localStorage.getItem(key); return v ? { value: v } : null; } catch { return null; } },
  set: (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } },
};

const DroidCard = memo(({ d, tier, on, rc, tc, isR, onClick }) => (
  <div style={{position:"relative",cursor:d.locked?"default":"pointer"}} onClick={d.locked?undefined:onClick}>
    <div style={{padding:on?2:1,borderRadius:8,background:on?(isR?"linear-gradient(135deg,#f472b6,#fbbf24,#34d399,#38bdf8,#a78bfa)":tc):"#1f2937",boxShadow:on?`0 0 ${isR?18:10}px ${tc}55`:"none",transition:"all 0.2s"}}>
      <div style={{background:on?"#060e08":"#0d1117",borderRadius:7,overflow:"hidden",aspectRatio:"1",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",position:"relative",padding:4}}>
        <div style={{filter:on?"none":"brightness(0.3) saturate(0)",transition:"filter 0.25s",display:"flex",alignItems:"center",justifyContent:"center"}}>
          <DroidSVG id={d.id} tier={on?tier:"デフォルト"} size={46}/>
        </div>
        {on && !d.locked && <><span style={{position:"absolute",top:2,left:2,fontSize:6,color:tc}}>✦</span><span style={{position:"absolute",top:2,right:2,fontSize:6,color:tc}}>✦</span></>}
        <div style={{position:"absolute",bottom:0,left:0,right:0,padding:"1px 0",textAlign:"center",background:on?tc+"33":"#0005",fontSize:6,fontWeight:700,color:on?tc:rc}}>{d.rarity}</div>
      </div>
    </div>
    <div style={{textAlign:"center",marginTop:4,fontSize:10,fontWeight:800,color:on?"#f1f5f9":"#6b7280",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",letterSpacing:0.5}}>{d.locked?"?????????":d.name}</div>
    {on && !d.locked && <div style={{position:"absolute",top:-4,right:-4,width:14,height:14,borderRadius:"50%",background:"#22c55e",display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,color:"#fff",fontWeight:900,border:"2px solid #060a10"}}>✓</div>}
  </div>
));

const WipList = memo(({ ch, tog, wk, togWk }) => {
  const [wRarity, setWRarity] = useState("すべて");

  const workingDroids = useMemo(() => {
    const result = [];
    DROIDS.forEach(d => {
      if (d.locked) return;
      TIERS.forEach(t => {
        if (wk[d.id]?.[t]) result.push({ d, t });
      });
    });
    return result;
  }, [wk]);

  const filtered = useMemo(() => {
    if (wRarity === "すべて") return workingDroids;
    return workingDroids.filter(({d}) => d.rarity === wRarity);
  }, [workingDroids, wRarity]);

  const grouped = useMemo(() => {
    const g = {}; RARITY_ORDER.forEach(r => g[r] = []);
    filtered.forEach(item => g[item.d.rarity]?.push(item));
    return g;
  }, [filtered]);

  return (
    <div style={{padding:"12px 10px 80px",maxWidth:640,margin:"0 auto"}}>
      <h2 style={{color:"#38bdf8",fontSize:15,fontWeight:900,letterSpacing:2,margin:"0 0 4px"}}>⚙ 作業中ドロイド一覧</h2>
      <p style={{color:"#4b5563",fontSize:10,marginBottom:10}}>作業ドロイドに設定した個体をレア度別に表示。</p>
      <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:12}}>
        {["すべて",...RARITY_ORDER].map(r => {
          const on = wRarity === r; const c = RARITY_COLOR[r] || "#38bdf8";
          const count = r === "すべて" ? workingDroids.length : workingDroids.filter(({d}) => d.rarity === r).length;
          return (
            <button key={r} onClick={() => setWRarity(r)} style={{padding:"4px 10px",borderRadius:18,border:`1px solid ${on?c:"#1f2937"}`,background:on?c+"22":"transparent",color:on?c:"#4b5563",cursor:"pointer",fontFamily:"inherit",fontSize:10,fontWeight:700}}>
              {r} <span style={{opacity:0.7}}>({count})</span>
            </button>
          );
        })}
      </div>
      {filtered.length === 0
        ? <div style={{color:"#374151",fontSize:12,textAlign:"center",padding:32}}>このレア度に作業中ドロイドはありません</div>
        : <div style={{display:"flex",flexDirection:"column",gap:4}}>
            {RARITY_ORDER.map(rar => {
              const items = grouped[rar] || [];
              if (!items.length) return null;
              const rc = RARITY_COLOR[rar];
              return (
                <div key={rar} style={{marginBottom:6}}>
                  <div style={{display:"flex",alignItems:"center",gap:6,paddingLeft:6,borderLeft:`3px solid ${rc}`,marginBottom:5}}>
                    <span style={{color:rc,fontSize:9,fontWeight:800,letterSpacing:2}}>{rar}</span>
                    <span style={{color:"#374151",fontSize:9}}>{items.length}</span>
                  </div>
                  {items.map(({d, t}) => {
                    const tc = TIER_COLOR[t];
                    const collected = !!ch[d.id]?.[t];
                    return (
                      <div key={`${d.id}-${t}`} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 10px",borderRadius:9,background:"#0d1117",border:`1px solid ${tc}55`,marginBottom:3}}>
                        <DroidSVG id={d.id} tier={t} size={36}/>
                        <div style={{flex:1}}>
                          <div style={{fontSize:11,fontWeight:700,color:"#e2e8f0"}}>{d.name}</div>
                          <div style={{fontSize:9,color:rc}}>{d.rarity} · CPS {d.cps}</div>
                          <div style={{fontSize:8,color:tc,marginTop:1,fontWeight:600}}>{t}</div>
                        </div>
                        <div style={{display:"flex",flexDirection:"column",gap:3,alignItems:"center"}}>
                          <button onClick={() => togWk(d.id, t)} style={{padding:"3px 7px",borderRadius:7,border:`1px solid #f9731644`,background:"#1a0e00",color:"#f97316",cursor:"pointer",fontFamily:"inherit",fontSize:8,fontWeight:700}}>⚙ 解除</button>
                          {collected
                            ? <span style={{fontSize:8,color:"#22c55e",fontWeight:700}}>✓ 収集済</span>
                            : <button onClick={() => tog(d.id, t)} style={{padding:"3px 7px",borderRadius:7,border:`1px solid ${tc}44`,background:tc+"11",color:tc,cursor:"pointer",fontFamily:"inherit",fontSize:8,fontWeight:700}}>未収集</button>
                          }
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
      }
    </div>
  );
});

function Rebirth({rb, setRb}) {
  return (
    <div style={{padding:"12px 10px 80px",maxWidth:640,margin:"0 auto"}}>
      <h2 style={{color:"#f97316",fontSize:15,fontWeight:900,letterSpacing:2,margin:"0 0 4px"}}>🔄 リバース要件</h2>
      <p style={{color:"#4b5563",fontSize:10,marginBottom:12}}>タップで完了マーク。ドロイドはアクティブ状態が必要。</p>
      <div style={{display:"flex",flexDirection:"column",gap:6}}>
        {REBIRTHS.map(r => {
          const done = rb >= r.level; const next = rb === r.level - 1;
          return (
            <div key={r.level} onClick={() => setRb(done ? r.level-1 : r.level)} style={{borderRadius:10,border:`1px solid ${done?"#f97316":next?"#f9731644":"#1f2937"}`,background:done?"#0f1a00":next?"#1a0e00":"#0d1117",padding:"9px 11px",cursor:"pointer",transition:"all 0.2s"}}>
              <div style={{display:"flex",alignItems:"center",gap:9}}>
                <div style={{width:30,height:30,borderRadius:"50%",flexShrink:0,background:done?"#f97316":next?"#f9731622":"#1f2937",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:900,color:done?"#000":next?"#f97316":"#374151"}}>{done?"✓":r.level}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:r.bonus?2:4}}>
                    <span style={{fontWeight:700,fontSize:11,color:done?"#4ade80":next?"#fb923c":"#6b7280"}}>リバース {r.level}</span>
                    <span style={{color:"#f97316",fontWeight:700,fontSize:10}}>💰 {r.cred}</span>
                  </div>
                  {r.bonus && (
                    <div style={{display:"flex",gap:4,marginBottom:4}}>
                      {r.bonus.cred && <span style={{fontSize:8,padding:"1px 5px",borderRadius:6,background:"#fbbf2422",color:"#fbbf24",border:"1px solid #fbbf2444",fontWeight:700}}>クレジット {r.bonus.cred}</span>}
                      {r.bonus.exp && <span style={{fontSize:8,padding:"1px 5px",borderRadius:6,background:"#f9731622",color:"#f97316",border:"1px solid #f9731644",fontWeight:700}}>EXP {r.bonus.exp}</span>}
                    </div>
                  )}
                  <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
                    {r.ds.map((d,i) => (
                      <span key={i} style={{fontSize:8,padding:"2px 6px",borderRadius:8,background:TIER_COLOR[d.t]+"22",color:TIER_COLOR[d.t],border:`1px solid ${TIER_COLOR[d.t]}44`,whiteSpace:"nowrap"}}>{d.n} ({d.t})</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Login({onLogin, loading}) {
  const [inp, setInp] = useState(() => localStorage.getItem("droidex-last-user") || "");
  const [pw, setPw] = useState(() => localStorage.getItem("droidex-last-pw") || "");
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState("");

  const handleLogin = () => {
    if (!inp.trim()) { setErr("ユーザー名を入力してください"); return; }
    if (!pw) { setErr("パスワードを入力してください"); return; }
    setErr("");
    // 新規ユーザーならパスワードを登録、既存ユーザーなら照合
    const savedPw = localStorage.getItem(`droidex-pw:${inp.trim()}`);
    if (!savedPw) {
      // 初回登録
      localStorage.setItem(`droidex-pw:${inp.trim()}`, pw);
    } else if (savedPw !== pw) {
      setErr("パスワードが違います");
      return;
    }
    // ユーザー名・パスワードをこの端末に記憶
    localStorage.setItem("droidex-last-user", inp.trim());
    localStorage.setItem("droidex-last-pw", pw);
    onLogin(inp.trim());
  };

  return (
    <div style={{minHeight:"100vh",background:"#060a10",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Helvetica Neue',Arial,sans-serif"}}>
      <div style={{position:"relative",background:"#0d1117",border:"1px solid #1f2937",borderRadius:22,padding:"44px 32px",textAlign:"center",maxWidth:360,width:"90%",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-70,left:"50%",transform:"translateX(-50%)",width:240,height:240,background:"radial-gradient(circle,#f9731612 0%,transparent 70%)",pointerEvents:"none"}}/>
        <div style={{fontSize:62,marginBottom:5,lineHeight:1}}>🤖</div>
        <h1 style={{fontSize:30,fontWeight:900,letterSpacing:5,margin:"0 0 4px",background:"linear-gradient(90deg,#f472b6,#fbbf24,#34d399,#38bdf8)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>ドロイド図鑑</h1>
        <p style={{color:"#374151",fontSize:9,letterSpacing:3,marginBottom:5}}>DROID TYCOON COLLECTION TRACKER</p>
        <div style={{color:"#4b5563",fontSize:11,lineHeight:1.7,marginBottom:20}}>
          全54種 × 5段階 = 270スロット<br/>
          <span style={{fontSize:10,color:"#374151"}}>SVGアイコン自動生成 · 段階ごとに色変化</span>
        </div>

        {/* ユーザー名 */}
        <div style={{marginBottom:8}}>
          <input
            style={{width:"100%",boxSizing:"border-box",background:"#060a10",border:"1px solid #1f2937",borderRadius:9,padding:"11px 13px",color:"#e2e8f0",fontSize:13,fontFamily:"inherit",outline:"none"}}
            placeholder="ユーザー名..." value={inp} onChange={e => setInp(e.target.value)}
            onKeyDown={e => e.key==="Enter" && handleLogin()}
          />
        </div>

        {/* パスワード */}
        <div style={{marginBottom:err?8:16,position:"relative"}}>
          <input
            type={showPw?"text":"password"}
            style={{width:"100%",boxSizing:"border-box",background:"#060a10",border:"1px solid #1f2937",borderRadius:9,padding:"11px 42px 11px 13px",color:"#e2e8f0",fontSize:13,fontFamily:"inherit",outline:"none"}}
            placeholder="パスワード..." value={pw} onChange={e => setPw(e.target.value)}
            onKeyDown={e => e.key==="Enter" && handleLogin()}
          />
          <button onClick={() => setShowPw(v=>!v)} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:16,color:"#4b5563",padding:2}}>
            {showPw ? "🙈" : "👁"}
          </button>
        </div>

        {/* エラー */}
        {err && <div style={{color:"#f87171",fontSize:11,marginBottom:12,fontWeight:700}}>{err}</div>}

        {/* ログインボタン */}
        <button
          style={{width:"100%",background:"linear-gradient(135deg,#f97316,#dc2626)",color:"#fff",border:"none",borderRadius:9,padding:"12px",fontWeight:900,fontSize:14,cursor:"pointer",fontFamily:"inherit"}}
          onClick={handleLogin} disabled={loading}
        >{loading?"…":"開始 →"}</button>

        <p style={{color:"#374151",fontSize:9,marginTop:12}}>初回ログイン時にパスワードが登録されます</p>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("login");
  const [user, setUser] = useState("");
  const [ch, setCh] = useState({}); const [rb, setRb] = useState(0);
  const [wk, setWk] = useState({});
  const [loading] = useState(false); const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [tier, setTier] = useState("デフォルト");
  const [rf, setRf] = useState("すべて");
  const [detail, setDetail] = useState(null);

  const save = useCallback((u, c, r, w) => {
    if (!u) return; setSaving(true);
    storage.set(`${SK}:${u}`, JSON.stringify({checked:c,rebirth:r,working:w}));
    setSaving(false);
  }, []);

  const flash = useCallback(m => { setToast(m); setTimeout(() => setToast(""), 2200); }, []);

  const login = useCallback((n) => {
    let c = {}, r = 0, w = {};
    try { const res = storage.get(`${SK}:${n}`); if (res?.value) { const d = JSON.parse(res.value); c = d.checked||{}; r = d.rebirth||0; w = d.working||{}; } } catch(e) {}
    setCh(c); setRb(r); setWk(w); setUser(n); setPage("col");
    flash(`ようこそ、${n}！`);
  }, [flash]);

  const tog = useCallback((id, t) => {
    setCh(prev => {
      const n = {...prev, [id]:{...prev[id],[t]:!prev[id]?.[t]}};
      save(user, n, rb, wk);
      return n;
    });
  }, [user, rb, wk, save]);

  const togWk = useCallback((id, t) => {
    setWk(prev => {
      const n = {...prev, [id]:{...prev[id],[t]:!prev[id]?.[t]}};
      save(user, ch, rb, n);
      return n;
    });
  }, [user, ch, rb, save]);

  const doRb = useCallback(n => { setRb(n); save(user, ch, n, wk); }, [user, ch, wk, save]);
  const openDetail = useCallback(d => setDetail(d), []);
  const closeDetail = useCallback(() => setDetail(null), []);

  const { total, done, pct, cps } = useMemo(() => {
    const total = DROIDS.length * TIERS.length;
    const done = DROIDS.reduce((s,d) => s + TIERS.filter(t => ch[d.id]?.[t]).length, 0);
    const pct = Math.round(done/total*100);
    const cps = DROIDS.reduce((s,d) => { const m = TIERS.reduce((mx,t) => ch[d.id]?.[t] ? Math.max(mx,TIER_MULT[t]) : mx, 0); return s + d.cps * m; }, 0);
    return { total, done, pct, cps };
  }, [ch]);

  const grp = useMemo(() => {
    const fil = DROIDS.filter(d => rf === "すべて" || d.rarity === rf);
    const g = {}; RARITY_ORDER.forEach(r => g[r] = []); fil.forEach(d => g[d.rarity]?.push(d));
    return g;
  }, [rf]);

  if (page === "login") return <Login onLogin={login} loading={loading}/>;

  const isR = tier === "レインボー";
  const tc = TIER_COLOR[tier];

  return (
    <div style={{minHeight:"100vh",background:"#060a10",color:"#e2e8f0",fontFamily:"'Helvetica Neue',Arial,sans-serif",userSelect:"none"}}>
      <RainbowGradDef />

      {toast && <div style={{position:"fixed",bottom:26,left:"50%",transform:"translateX(-50%)",background:"#111827",border:"2px solid #f97316",color:"#f97316",padding:"9px 24px",borderRadius:40,fontSize:12,zIndex:300,fontWeight:700,pointerEvents:"none",whiteSpace:"nowrap"}}>{toast}</div>}

      {detail && (
        <div style={{position:"fixed",inset:0,background:"#000d",zIndex:150,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={closeDetail}>
          <div style={{background:"#111827",border:`2px solid ${RARITY_COLOR[detail.rarity]}`,borderRadius:20,padding:20,width:310,maxWidth:"92vw"}} onClick={e => e.stopPropagation()}>
            <div style={{height:120,background:"#0a0f1a",borderRadius:12,marginBottom:12,display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
              <DroidSVG id={detail.id} tier={tier} size={90}/>
              <button onClick={closeDetail} style={{position:"absolute",top:8,right:8,background:"#1f2937",border:"1px solid #374151",borderRadius:8,color:"#9ca3af",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:700,padding:"4px 10px",lineHeight:1}}>← 戻る</button>
              <div style={{position:"absolute",bottom:6,left:8}}>
                <span style={{fontSize:9,padding:"2px 7px",borderRadius:10,background:RARITY_COLOR[detail.rarity]+"33",color:RARITY_COLOR[detail.rarity],border:`1px solid ${RARITY_COLOR[detail.rarity]}55`,fontWeight:700}}>{detail.rarity}</span>
              </div>
            </div>
            <div style={{fontSize:18,fontWeight:900,color:"#fff",marginBottom:4,letterSpacing:1}}>{detail.locked?"??? ICONIC":detail.name}</div>
            <div style={{marginBottom:14}}></div>
            {detail.locked
              ? <div style={{color:"#6b7280",fontSize:12,textAlign:"center",padding:12}}>🔒 未解放のアイコニックドロイド</div>
              : <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:5,marginBottom:5}}>
                  {TIERS.slice(0,3).map(t => { const on = !!ch[detail.id]?.[t]; const c = TIER_COLOR[t]; return (
                    <button key={t} onClick={() => tog(detail.id,t)} style={{padding:"8px 3px",borderRadius:9,border:`2px solid ${on?c:"#374151"}`,background:on?c+"22":"#0f172a",color:on?c:"#4b5563",cursor:"pointer",fontFamily:"inherit",display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
                      <DroidSVG id={detail.id} tier={t} size={28}/>
                      <span style={{fontSize:8,fontWeight:700}}>{t}</span>
                      <span style={{fontSize:8,opacity:on?1:0.5}}>{on?"✓ 収集済":"未収集"}</span>
                    </button>
                  ); })}
                </div>}
            {!detail.locked && <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:5}}>
              {TIERS.slice(3).map(t => { const on = !!ch[detail.id]?.[t]; const c = TIER_COLOR[t]; return (
                <button key={t} onClick={() => tog(detail.id,t)} style={{padding:"8px 3px",borderRadius:9,border:`2px solid ${on?c:"#374151"}`,background:on?c+"22":"#0f172a",color:on?c:"#4b5563",cursor:"pointer",fontFamily:"inherit",display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
                  <DroidSVG id={detail.id} tier={t} size={28}/>
                  <span style={{fontSize:8,fontWeight:700}}>{t}</span>
                  <span style={{fontSize:8,opacity:on?1:0.5}}>{on?"✓ 収集済":"未収集"}</span>
                </button>
              ); })}
            </div>}
            {!detail.locked && (
              <div style={{marginTop:10,borderTop:"1px solid #1f2937",paddingTop:10}}>
                <div style={{fontSize:9,color:"#6b7280",fontWeight:700,letterSpacing:2,marginBottom:6}}>⚙ 作業ドロイド</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:4}}>
                  {TIERS.map(t => { const on = !!wk[detail.id]?.[t]; const c = TIER_COLOR[t]; return (
                    <button key={t} onClick={() => togWk(detail.id,t)} style={{padding:"6px 2px",borderRadius:8,border:`2px solid ${on?c:"#374151"}`,background:on?c+"33":"#0a0f1a",color:on?c:"#4b5563",cursor:"pointer",fontFamily:"inherit",display:"flex",flexDirection:"column",alignItems:"center",gap:1}}>
                      <DroidSVG id={detail.id} tier={t} size={22}/>
                      <span style={{fontSize:7,fontWeight:700}}>{t}</span>
                      <span style={{fontSize:7,opacity:on?1:0.5}}>{on?"⚙":"—"}</span>
                    </button>
                  ); })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <nav style={{background:"#0d1117",borderBottom:"1px solid #1f2937",padding:"0 12px",display:"flex",alignItems:"center",height:48,gap:8,position:"sticky",top:0,zIndex:50}}>
        <div style={{display:"flex",alignItems:"center",gap:5,marginRight:6}}>
          <span style={{fontSize:16}}>🤖</span>
          <span style={{fontSize:13,fontWeight:900,letterSpacing:2,background:"linear-gradient(90deg,#f472b6,#fbbf24,#34d399,#38bdf8)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>ドロイド図鑑</span>
          {saving && <span style={{fontSize:7,color:"#fbbf24"}}>●</span>}
        </div>
        <div style={{display:"flex",gap:3}}>
          {[["col","図鑑"],["wip","作業中"],["reb","リバース"]].map(([p,l]) => (
            <button key={p} onClick={() => setPage(p)} style={{padding:"4px 11px",borderRadius:7,border:"none",background:page===p?"#f97316":"transparent",color:page===p?"#fff":"#6b7280",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:700}}>{l}</button>
          ))}
        </div>
        <span style={{marginLeft:"auto",fontSize:10,color:"#4b5563",background:"#1f2937",padding:"3px 9px",borderRadius:18}}>👤 {user}</span>
      </nav>

      <div style={{height:4,background:"#1f2937"}}><div style={{height:"100%",width:`${pct}%`,background:"linear-gradient(90deg,#f472b6,#fbbf24,#34d399,#38bdf8,#c084fc)",transition:"width 0.6s"}}/></div>

      <div style={{display:"flex",background:"#0d1117",borderBottom:"1px solid #1f2937"}}>
        {[{l:"収集",v:`${done}/${total}`,c:"#38bdf8"},{l:"達成率",v:`${pct}%`,c:"#a78bfa"},{l:"リバース",v:`${rb}/21`,c:"#f59e0b"}].map(({l,v,c}) => (
          <div key={l} style={{flex:1,textAlign:"center",padding:"7px 2px",borderRight:"1px solid #1f2937"}}>
            <div style={{fontSize:13,fontWeight:900,color:c}}>{v}</div>
            <div style={{fontSize:8,color:"#4b5563"}}>{l}</div>
          </div>
        ))}
      </div>

      {page === "col" && (
        <div>
          <div style={{background:"#0d1117",display:"flex",borderBottom:"2px solid #1f2937",padding:"7px 8px 0",gap:3,overflowX:"auto"}}>
            {TIERS.map(t => {
              const on = tier === t; const c = TIER_COLOR[t];
              return (<button key={t} onClick={() => setTier(t)} style={{flexShrink:0,padding:"6px 10px",borderRadius:"7px 7px 0 0",border:`1px solid ${on?c:"#1f2937"}`,borderBottom:on?"none":"1px solid #1f2937",background:on?c+"18":"transparent",color:on?c:"#374151",cursor:"pointer",fontFamily:"inherit",fontSize:10,fontWeight:700,marginBottom:on?-2:0,zIndex:on?1:0,position:"relative"}}>{t}</button>);
            })}
          </div>

          <div style={{display:"flex",gap:4,flexWrap:"wrap",padding:"7px 8px",background:"#0a0e17",borderBottom:"1px solid #1f2937",alignItems:"center"}}>
            {["すべて",...RARITY_ORDER].map(r => {
              const on = rf === r; const c = RARITY_COLOR[r] || "#38bdf8";
              return (<button key={r} onClick={() => setRf(r)} style={{padding:"3px 9px",borderRadius:18,border:`1px solid ${on?c:"#1f2937"}`,background:on?c+"22":"transparent",color:on?c:"#4b5563",cursor:"pointer",fontFamily:"inherit",fontSize:10,fontWeight:700}}>{r}</button>);
            })}
          </div>

          <div style={{padding:"4px 10px",background:"#0a0e17",borderBottom:"1px solid #111"}}>
            <span style={{fontSize:9,color:tc,fontWeight:700}}>{tier}: {DROIDS.filter(d=>ch[d.id]?.[tier]).length}/{DROIDS.length} 収集済み</span>
          </div>

          <div style={{padding:"10px 8px 80px"}}>
            {RARITY_ORDER.map(rarity => {
              const ds = grp[rarity] || []; if (!ds.length) return null;
              const rc = RARITY_COLOR[rarity];
              return (
                <div key={rarity} style={{marginBottom:18}}>
                  <div style={{display:"flex",alignItems:"center",gap:7,paddingLeft:7,borderLeft:`3px solid ${rc}`,marginBottom:7}}>
                    <span style={{color:rc,fontSize:10,fontWeight:800,letterSpacing:2}}>{rarity}</span>
                    <span style={{color:"#374151",fontSize:9}}>{ds.filter(d=>ch[d.id]?.[tier]).length}/{ds.length}</span>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(76px,1fr))",gap:5}}>
                    {ds.map(d => (
                      <DroidCard
                        key={d.id}
                        d={d}
                        tier={tier}
                        on={!!ch[d.id]?.[tier]}
                        rc={rc}
                        tc={tc}
                        isR={isR}
                        onClick={() => openDetail(d)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {page === "wip" && <WipList ch={ch} tog={tog} wk={wk} togWk={togWk}/>}
      {page === "reb" && <Rebirth rb={rb} setRb={doRb}/>}
    </div>
  );
}
