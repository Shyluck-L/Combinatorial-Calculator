Combinatorial Calculator — Discrete Mathematics Programming Assignment

執行：雙擊 index.html，使用瀏覽器開啟即可。
所有檔案請放在同一資料夾：
- index.html：頁面結構與左側選單
- style.css：視覺外觀，已用中文分區註解
- script.js：計算邏輯、功能切換、公式彈出視窗

介面：左側 Part 1~4 / Bonus 可切換，右側只顯示一項功能。
點擊每個結果數字右邊的 i 圖示，可查看中英公式說明。
切換功能不會清除輸入與已計算的結果。

CSS 自行修改：
1. style.css 的 :root 可調整淺紫、白色、文字、按鈕等配色。
2. --sidebar-width 調整左側選單寬度。
3. CSS 第 04 區控制側欄；第 07 區控制結果與 i 圖示。
4. 第 10 區控制公式視窗；第 11 區是手機版畫面。

範圍：
Part 1：P(n,r)、C(n,r)、n^r、C(n+r-1,r)
Part 2：Catalan、Triangular、Harmonic、Fibonacci、Lucas
Part 3：Eulerian a(m,0..m-1)
Part 4：第二類 Stirling S(m,1..n)
Bonus：區分物品、區分容器、允許空容器等 8 種分配情況

使用 BigInt 進行整數計算以避免大整數精度損失。
Harmonic 數列用浮點數並顯示至小數第 10 位。
輸入數值最大為 100，防止頁面產生過量結果。
