/* Song packs for Guess the Song: [title, artist]. The host looks each one up on Apple's free iTunes Search API to get a 30-second preview clip.
   The artist is only a hint for finding the right recording, so a close cover or re-recording is accepted if the exact one has no clip. */
export const PACKS={
 classics:{name:'Christmas classics',songs:[
  ['White Christmas','Bing Crosby'],['Rudolph the Red-Nosed Reindeer','Gene Autry'],['Jingle Bell Rock','Bobby Helms'],['Rockin\' Around the Christmas Tree','Brenda Lee'],
  ['It\'s Beginning to Look a Lot Like Christmas','Michael Bublé'],['Santa Claus Is Comin\' to Town','Bruce Springsteen'],['Let It Snow! Let It Snow! Let It Snow!','Dean Martin'],
  ['The Christmas Song','Nat King Cole'],['Have Yourself a Merry Little Christmas','Frank Sinatra'],['Winter Wonderland','Dean Martin'],['Blue Christmas','Elvis Presley'],
  ['Silver Bells','Bing Crosby'],['Frosty the Snowman','Jimmy Durante'],['Here Comes Santa Claus','Gene Autry'],['Sleigh Ride','The Ronettes'],['Little Saint Nick','The Beach Boys'],
  ['Run Rudolph Run','Chuck Berry'],['Feliz Navidad','José Feliciano'],['Santa Baby','Eartha Kitt'],['Baby, It\'s Cold Outside','Dean Martin'],
  ['Christmas (Baby Please Come Home)','Darlene Love'],['A Holly Jolly Christmas','Burl Ives'],['It\'s the Most Wonderful Time of the Year','Andy Williams'],
  ['I\'ll Be Home for Christmas','Bing Crosby'],['Jingle Bells','Frank Sinatra'],['I Saw Mommy Kissing Santa Claus','The Jackson 5'],['Mele Kalikimaka','Bing Crosby'],
  ['The Little Drummer Boy','Bing Crosby'],['Let It Snow','Frank Sinatra'],['Do You Hear What I Hear?','Bing Crosby']]},
 pop:{name:'Christmas pop',songs:[
  ['All I Want for Christmas Is You','Mariah Carey'],['Last Christmas','Wham!'],['Underneath the Tree','Kelly Clarkson'],['Santa Tell Me','Ariana Grande'],['Mistletoe','Justin Bieber'],
  ['Merry Christmas, Happy Holidays','*NSYNC'],['Christmas Tree Farm','Taylor Swift'],['Please Come Home for Christmas','Eagles'],['Wrapped in Red','Kelly Clarkson'],
  ['Cozy Little Christmas','Katy Perry'],['Shake Up Christmas','Train'],['Where Are You Christmas?','Faith Hill'],['Christmas Lights','Coldplay'],['Step Into Christmas','Elton John'],
  ['Happy Xmas (War Is Over)','John Lennon'],['Wonderful Christmastime','Paul McCartney'],['Merry Christmas Everyone','Shakin\' Stevens'],['Driving Home for Christmas','Chris Rea'],
  ['Fairytale of New York','The Pogues'],['Do They Know It\'s Christmas?','Band Aid'],['Stay Another Day','East 17'],['Santa Claus Is Back in Town','Elvis Presley'],
  ['Holly Jolly Christmas','Michael Bublé'],['It\'s Beginning to Look a Lot Like Christmas','Michael Bublé'],['Mary, Did You Know?','Pentatonix'],
  ['That\'s Christmas to Me','Pentatonix'],['Sleigh Ride','Pentatonix'],['Jingle Bell Rock','Hall & Oates'],['Rockin\' Around the Christmas Tree','Miley Cyrus'],['Merry Christmas','Ed Sheeran & Elton John']]},
 movies:{name:'Christmas movies & TV',songs:[
  ['You\'re a Mean One, Mr. Grinch','Thurl Ravenscroft'],['Believe','Josh Groban'],['Hot Chocolate','Tom Hanks'],['Somewhere in My Memory','John Williams'],['Linus and Lucy','Vince Guaraldi Trio'],
  ['Christmas Time Is Here','Vince Guaraldi Trio'],['Christmas Vacation','Mavis Staples'],['Where Are You Christmas?','Faith Hill'],['A Holly Jolly Christmas','Burl Ives'],
  ['Rockin\' Around the Christmas Tree','Brenda Lee'],['All I Want for Christmas Is You','Mariah Carey'],['Jingle Bell Rock','Bobby Helms'],['Let It Snow! Let It Snow! Let It Snow!','Vaughn Monroe'],
  ['Silver and Gold','Burl Ives'],['The Chipmunk Song','Alvin & The Chipmunks'],['All I Want for Christmas Is My Two Front Teeth','Spike Jones'],['White Christmas','Bing Crosby'],
  ['Walking in the Air','Aled Jones'],['Merry Christmas Mr. Lawrence','Ryuichi Sakamoto'],['Christmas Canon','Trans-Siberian Orchestra'],['Carol of the Bells','Trans-Siberian Orchestra'],
  ['Santa Claus Is Comin\' to Town','The Jackson 5'],['Run Rudolph Run','Chuck Berry'],['Fairytale of New York','The Pogues'],['It\'s the Most Wonderful Time of the Year','Andy Williams'],
  ['Mele Kalikimaka','Bing Crosby'],['Have Yourself a Merry Little Christmas','Judy Garland'],['Winter Wonderland','Eurythmics'],['Santa Baby','Eartha Kitt'],['Do You Want to Build a Snowman?','Kristen Bell']]},
 carols:{name:'Carols & the Nativity',songs:[
  ['Silent Night','Bing Crosby'],['O Holy Night','Mariah Carey'],['Joy to the World','Whitney Houston'],['Hark! The Herald Angels Sing','Pentatonix'],['O Come, All Ye Faithful','Pentatonix'],
  ['Away in a Manger','Kristin Chenoweth'],['O Little Town of Bethlehem','Jars of Clay'],['The First Noel','Josh Groban'],['Angels We Have Heard on High','Michael W. Smith'],
  ['Go Tell It on the Mountain','Mahalia Jackson'],['The Little Drummer Boy','Pentatonix'],['What Child Is This?','Vince Guaraldi Trio'],['Mary, Did You Know?','Pentatonix'],
  ['O Come, O Come, Emmanuel','Sufjan Stevens'],['It Came Upon the Midnight Clear','Bing Crosby'],['God Rest Ye Merry, Gentlemen','Pentatonix'],['Do You Hear What I Hear?','Whitney Houston'],
  ['Carol of the Bells','Pentatonix'],['O Come, All Ye Faithful (Adeste Fideles)','Celtic Woman'],['Silent Night','Celine Dion'],['O Holy Night','Josh Groban'],
  ['Joy to the World (Unto Us a Savior Is Born)','Chris Tomlin'],['Hallelujah Chorus','The Mormon Tabernacle Choir'],['Go, Tell It on the Mountain','Mahalia Jackson'],
  ['Let Heaven and Nature Sing','Lauren Daigle'],['Noel','Chris Tomlin'],['Emmanuel','Michael W. Smith'],['The Christmas Song','Pentatonix'],['O Come, O Come Emmanuel','Kari Jobe'],['Little Drummer Boy','For King & Country']]},
 hits:{name:'Party hits (not Christmas)',songs:[
  ['Mr. Brightside','The Killers'],['Don\'t Stop Believin\'','Journey'],['Uptown Funk','Mark Ronson'],['Shake It Off','Taylor Swift'],['Bohemian Rhapsody','Queen'],['Sweet Caroline','Neil Diamond'],
  ['Dancing Queen','ABBA'],['Billie Jean','Michael Jackson'],['I Wanna Dance with Somebody','Whitney Houston'],['September','Earth, Wind & Fire'],['Africa','Toto'],['Livin\' on a Prayer','Bon Jovi'],
  ['Girls Just Want to Have Fun','Cyndi Lauper'],['Wannabe','Spice Girls'],['Hey Ya!','OutKast'],['Crazy in Love','Beyoncé'],['Rolling in the Deep','Adele'],['Someone Like You','Adele'],
  ['Shape of You','Ed Sheeran'],['Blinding Lights','The Weeknd'],['Levitating','Dua Lipa'],['As It Was','Harry Styles'],['Anti-Hero','Taylor Swift'],['Flowers','Miley Cyrus'],['good 4 u','Olivia Rodrigo'],
  ['Happy','Pharrell Williams'],['Can\'t Stop the Feeling!','Justin Timberlake'],['Thinking Out Loud','Ed Sheeran'],['Party in the U.S.A.','Miley Cyrus'],['Since U Been Gone','Kelly Clarkson'],
  ['Don\'t Stop Me Now','Queen'],['We Will Rock You','Queen'],['Take On Me','a-ha'],['Total Eclipse of the Heart','Bonnie Tyler'],['Eye of the Tiger','Survivor'],
  ['I Want It That Way','Backstreet Boys'],['...Baby One More Time','Britney Spears'],['Toxic','Britney Spears'],['Say My Name','Destiny\'s Child'],['Single Ladies (Put a Ring on It)','Beyoncé'],
  ['Firework','Katy Perry'],['Roar','Katy Perry'],['Teenage Dream','Katy Perry'],['Poker Face','Lady Gaga'],['Bad Romance','Lady Gaga'],
  ['Just Dance','Lady Gaga'],['Tik Tok','Kesha'],['Party Rock Anthem','LMFAO'],['I Gotta Feeling','Black Eyed Peas'],['Where Is the Love?','Black Eyed Peas'],
  ['Get Lucky','Daft Punk'],['Don\'t Start Now','Dua Lipa'],['Physical','Dua Lipa'],['Watermelon Sugar','Harry Styles'],['Bad Guy','Billie Eilish'],
  ['drivers license','Olivia Rodrigo'],['Cruel Summer','Taylor Swift'],['Love Story','Taylor Swift'],['Blank Space','Taylor Swift'],['Bad Blood','Taylor Swift'],
  ['Cheap Thrills','Sia'],['Chandelier','Sia'],['Shut Up and Dance','Walk the Moon'],['Counting Stars','OneRepublic'],['Home','Phillip Phillips'],
  ['Stronger','Kelly Clarkson'],['Moves Like Jagger','Maroon 5'],['Sugar','Maroon 5'],['Girls Like You','Maroon 5'],['Can\'t Feel My Face','The Weeknd'],
  ['Stayin\' Alive','Bee Gees'],['Super Freak','Rick James'],['Pour Some Sugar on Me','Def Leppard'],['Sweet Child o\' Mine','Guns N\' Roses'],['Jump','Van Halen'],
  ['Come On Eileen','Dexys Midnight Runners'],['Walking on Sunshine','Katrina and the Waves'],['Don\'t You (Forget About Me)','Simple Minds'],['Just the Way You Are','Bruno Mars'],['24K Magic','Bruno Mars']]}
};
export const PACK_ORDER=['classics','pop','movies','carols','hits'];
