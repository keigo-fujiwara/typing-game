document.addEventListener("DOMContentLoaded",() => {
    let startFlag = 0; // 0→開始前、１→開始待機、２→ゲーム中、３→終了
    let startTime;
    let missTypeCount = 0;
    let typeCount = 0;
    let current = 0;
    let letterCount= 0;
    let typedText;
    let untypedText;

    const wordObjList = [];
    const wordLength = 20;
    const panelContainer = document.getElementsByClassName("panel-container")[0];

    const clearSound = document.getElementById("type_clear");
    const missSound = document.getElementById("type_miss");
    const countSound = document.getElementById("count_down");
    const startSound = document.getElementById("start_sound");

    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            // 0からiまでのランダムなインデックスを生成
            const j = Math.floor(Math.random() * (i + 1));
            // array[i] と array[j] を入れ替える
            [array[i], array[j]] = [array[j], array[i]];
        };
        return array;
    };

    function wordObjListMake(data){
        const lines = data.split("\n");
        shuffleArray(lines);
        for(let i=0;i<wordLength;i++){
            let word = lines[i].split(",");
            wordObjList.push({
                "untyped": word[0],
                "typed": "",
                "word": word[0],
                "letterLength":word[0].length,
            });
        };
    };

    function createPanels() {
        panelContainer.innerHTML = "";
        for (let i = 0; i < wordLength ; i++) {
            const panel = document.createElement("div");
            const typedSpan = document.createElement("span");
            const untypedSpan = document.createElement("span");

            panel.id = "panel-" + i;
            panel.className = "panel";
            typedSpan.id = "typed-"+i;
            typedSpan.className = "typed";
            untypedSpan.id = "untyped-"+i;
            untypedSpan.className = "untyped"

            untypedSpan.textContent = wordObjList[i]["untyped"];
            letterCount += wordObjList[i]["letterLength"];

            panel.appendChild(typedSpan);
            panel.appendChild(untypedSpan);
            panelContainer.appendChild(panel);
        }
        panelContainer.classList.add("panel-container-play");
        //最初のパネルはここで光らせておく。
        document.getElementById("panel-0").classList.add("active");
    }

    function highlightCurrentPanel() {
        let currentPanel = document.getElementById(`panel-${current - 1}`);
        let nextPanel = document.getElementById(`panel-${current}`);
        currentPanel.classList.remove("active");
        currentPanel.classList.add("faded");
        nextPanel.classList.add("active");
    };

    function inputCheck(key){
        // Userの入力数カウント用の変数をインクリメントする。
        typeCount += 1;

        // 正解のキーをタイプしたら
        if(key == wordObjList[current]["untyped"].charAt(0)){
            // 音声再生ごとに、最初から流れるようにする。
            clearSound.currentTime = 0;
            clearSound.play();

            wordObjList[current]["typed"] = wordObjList[current]["typed"] + wordObjList[current]["untyped"].charAt(0);
            wordObjList[current]["untyped"] = wordObjList[current]["untyped"].substring(1);

            typedText.textContent = wordObjList[current]["typed"]
            untypedText.textContent = wordObjList[current]["untyped"]

            // ラスト1文字→次のワードへ
            if(wordObjList[current]["untyped"].length == 0){

                //1単語分終了したので、current インデックスをインクリメントする。
                current += 1;

                // ゲームの最終単語→ゲーム終了
                if(current == wordLength){
                    // ゲーム終了処理（後で追加）
                }
                else{
                    highlightCurrentPanel();
                    typedText = document.getElementById(`typed-${current}`)
                    untypedText = document.getElementById(`untyped-${current}`)
                }
            }
        }
        else{
            missSound.currentTime = 0;
            missSound.play();
            missTypeCount += 1;
        }
    }

    window.addEventListener("keydown", (event) => {
        if(startFlag == 0 && event.key == " "){
            startFlag = 2;
            (async () => {
                await fetch(`csv/word-jr-1.csv`)
                    .then(response => response.text())
                    .then(data => wordObjListMake(data))
                console.log(wordObjList);
                createPanels()
                typedText = document.getElementById(`typed-${current}`);
                untypedText = document.getElementById(`untyped-${current}`);
            })();
        }
        else if(startFlag == 2 && event.key.length == 1 && event.key.match(/^[a-zA-Z0-9!-/:-@\[-`{-~\s]*$/)){
            inputCheck(event.key);
        }
    })
});