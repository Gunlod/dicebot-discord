// BOT起動用のリクエスト受信部分
const http = require('http');
http.createServer(function(request, response) {
  if (request.method == "GET") {
    response.writeHead(200, {'Content-Type': 'text/plain'});
    response.end('Discord bot is active now \n');
  }
}).listen(3000);

// 以下、BOT本体（記述内容はdiscord.js v14に準拠）
const Discord = require("discord.js");
const client = new Discord.Client({ 
  intents: 
  Object.values(Discord.GatewayIntentBits)
  }) 

// 起動時のコンソールログ出力用
client.on('ready', client => {
  console.log(`${client.user.tag}にログインしました！`);
});

// メッセージ検知時の処理
client.on('messageCreate', async message => {
  // 検知メッセージが「/e19」の場合
  if(message.content == '/e19'){
    const dice = getDice();
    message.channel.send(dice + ":" + message.author.username);
    console.log(dice + ":" + message.author.username);
  // } else if (message.content == '/hancho') {
  //   const dice = getHancho();
  //   message.channel.send(dice + ":" + message.author.username);
  // } else if (message.content == '/kaiji') {
  //   const dice = getHancho();
  //   message.channel.send("1111:" + message.author.username);
  }
});

// メッセージ検知時の処理
client.on('messageCreate', async message => {
  // 検知メッセージが「/dice」の場合
  if(message.content == '/dice'){
    const dicemsg = await message.channel.send(
      '🎲をクリックしてください。\n' +
      '呼び出したユーザーが🆗をクリックすると結果が表示されます。');
    // クリックするだけでリアクションできるように自身でリアクションをしておく
    await dicemsg.react('🎲');
    await dicemsg.react('🆗');
    
    // フィルターを定義
    const filter = (reaction, user) => user.id === message.author.id && reaction.emoji.name === '🆗'

    // 🆗へのリアクションを待ち受けて処理を実行する
    dicemsg.awaitReactions({ filter, max: 1 })
    // リアクションを受け付け
    .then(() => {
      const resultAry = new Array();
      
      // 🎲へのリアクションを取得
      const reactionUsers = dicemsg.reactions.cache.get('🎲').users.cache;
      reactionUsers.forEach(function(data){
        if (data.id != dicemsg.author.id) {
          const test = client.users.cache.get(data.id);
          const result = getDice() + " : " + data.username;
          resultAry.push(result);
        }
      });
      // ダイス結果を降順ソートし、発言する
      resultAry.sort();
      resultAry.reverse();
      
      const { EmbedBuilder } = require('discord.js');
      message.channel.send({embeds: [
        new EmbedBuilder()
        .setDescription(resultAry.join('\n'))
      ]});
      
      // 呼び出しコマンドとBOTメッセージを削除する
      message.delete();
      dicemsg.delete();
    });
  }
});

// ログイン処理
client.login(process.env.DISCORD_BOT_TOKEN);

/**
 * ダイスの値を取得する
 **/
function getDice() {
  // 0 - 5 の6つのランダム数値を取得したうえで、+1したものをダイスの出目とする
  var dice1 = Math.floor(Math.random() * 6) + 1;
  var dice2 = Math.floor(Math.random() * 6) + 1;
  var dice3 = Math.floor(Math.random() * 6) + 1;
  var dice4 = Math.floor(Math.random() * 6) + 1;
  // 数値を文字列として結合するおまじない「""」
  return "" + dice1 + dice2 + dice3 + dice4;
}

/**
 * 四五六の値を取得する
 **/
function getHancho() {
  // 0 - 2 の3つのランダム数値を取得したうえで、+4したものをダイスの出目とする
  var dice1 = Math.floor(Math.random() * 3) + 4;
  var dice2 = Math.floor(Math.random() * 3) + 4;
  var dice3 = Math.floor(Math.random() * 3) + 4;
  var dice4 = Math.floor(Math.random() * 3) + 4;
  // 数値を文字列として結合するおまじない「""」
  return "" + dice1 + dice2 + dice3 + dice4;
}