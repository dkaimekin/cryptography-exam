// Original practice questions. In option strings: "+" = correct, "-" = wrong; text | reason.
const TOPICS = {
  1: 'Perfect secrecy, semantic security', 2: 'Stream ciphers and PRGs', 3: 'Block ciphers: DES, AES',
  4: 'Modes of operation', 5: 'Message integrity: MACs', 6: 'Hash functions', 7: 'Authenticated encryption',
  9: 'Diffie–Hellman', 10: 'RSA and ElGamal', 11: 'Chosen-ciphertext security', 12: 'Signatures and PKI',
  13: 'Elliptic curves, post-quantum', 14: 'Protocols and TLS 1.3'
};

const PART_A = [
  [1, 'A cipher has 2<sup>40</sup> possible keys and is used for 64-bit messages. Can it be perfectly secret?', [
    '-Yes, if every key is equally likely|Uniform keys are necessary but not enough: there are still too few of them.',
    '-Yes, if each key is used only once|One-time use does not create more keys.',
    '+No, there are fewer keys than messages|Shannon: perfect secrecy needs |K| ≥ |M|, and 2<sup>40</sup> &lt; 2<sup>64</sup>.',
    '-No, because XOR ciphers are never perfectly secret|The one-time pad is an XOR cipher and is perfectly secret.']],
  [2, 'What must be true of the nonce given to ChaCha20?', [
    '-It must stay secret|The nonce normally travels in the clear.',
    '+It must never repeat under one key|Same key and same nonce give the same keystream, which is a two-time pad.',
    '-It must be a prime number|There is no such rule.',
    '-It must equal the message length|Length plays no part in choosing the nonce.']],
  [3, 'Which AES step makes the cipher non-linear?', [
    '-ShiftRows|It only moves bytes around, which is linear.', '-MixColumns|It is a linear map over GF(2<sup>8</sup>).',
    '-AddRoundKey|It is an XOR.', '+SubBytes|The S-box is the only non-linear step. Without it AES would be a system of linear equations.']],
  [4, 'In CTR mode, one bit of ciphertext block c<sub>2</sub> is flipped. After decryption:', [
    '+only the same bit of m<sub>2</sub> is flipped|CTR is a stream cipher: m = c ⊕ keystream, so errors stay in place.',
    '-m<sub>2</sub> is garbled and one bit of m<sub>3</sub> flips|That describes CBC.',
    '-m<sub>2</sub> and all later blocks are garbled|The blocks are independent.',
    '-decryption stops with an error|CTR has no integrity check.']],
  [4, 'A 32-byte message is encrypted with AES-CBC and PKCS#7 padding. Without counting the IV, the ciphertext is:', [
    '-32 bytes|Padding is always added, even when the message already fits.', '-33 bytes|Ciphertext is a whole number of blocks.',
    '+48 bytes|A full block of 16 bytes, each of value 10 hex, is added.', '-64 bytes|One extra block is enough.']],
  [5, 'Why is H(k ‖ m) with SHA-256 a bad MAC?', [
    '-SHA-256 collisions are easy to find|No SHA-256 collision is known.',
    '-The hash reveals the key|Inverting SHA-256 is infeasible.',
    '+Eve can extend m and compute the new tag without k|This is length extension: the tag is the internal state after k ‖ m.',
    '-The tag is too short|256 bits is plenty.']],
  [6, 'Eve has one contract with a 256-bit hash h and wants a DIFFERENT file with the same hash h. For an ideal hash this costs about:', [
    '-2<sup>128</sup>|That is for any two colliding files. Here one of them is fixed.',
    '+2<sup>256</sup>|This is a second preimage, so the birthday trick does not help.',
    '-2<sup>64</sup>|Far too low.', '-2<sup>512</sup>|There are only 2<sup>256</sup> outputs.']],
  [6, 'What does a random salt stored next to each password hash achieve?', [
    '-It makes each hash slower to compute|Slowness comes from the function, for example Argon2.',
    '-It hides the hash from a database thief|The thief gets both salt and hash.',
    '+One precomputed table no longer works for all users|Each user needs a separate attack.',
    '-It lets the server recover a lost password|Hashes stay one-way.']],
  [7, 'A receiver decrypts an AES-GCM record and the tag check fails. What must it do?', [
    '+Return an error and no plaintext|Unverified plaintext must never be released.',
    '-Return the plaintext with a warning|This turns the receiver into an oracle.',
    '-Correct the wrong bits|GCM is not an error-correcting code.',
    '-Try again with the next nonce|A failed tag means the record is rejected.']],
  [9, 'What does an active man-in-the-middle exploit in plain Diffie–Hellman?', [
    '-The prime p is public|Public parameters are normal.',
    '+The public values are not authenticated|Neither side knows whose key share it received.',
    '-The discrete logarithm is easy|The attack needs no discrete logarithm.',
    '-The shared key is sent over the network|It is never sent.']],
  [10, 'Textbook RSA with e = 3 encrypts a short m with m<sup>3</sup> &lt; N. Eve recovers m by:', [
    '-factoring N|Not needed here.', '-computing c<sup>3</sup> mod N|That encrypts again.',
    '+taking the ordinary cube root of c|No reduction mod N took place, so c = m<sup>3</sup> over the integers.',
    '-asking for a second ciphertext|One is enough.']],
  [11, 'A CBC padding oracle decrypts a 16-byte block using at most about:', [
    '-256 queries|That is for one byte.', '+4 096 queries|256 guesses for each of 16 bytes: 16 · 256.',
    '-2<sup>64</sup> queries|The bytes are attacked one at a time.', '-2<sup>128</sup> queries|That is a brute-force scale.']],
  [12, 'A browser receives a certificate for www.bank.kz. Which key verifies the signature ON the certificate?', [
    '-the public key inside that certificate|Only true for self-signed certificates.',
    '-the private key of www.bank.kz|Private keys sign, they do not verify, and the browser never has it.',
    '+the public key of the CA that issued it|The issuer signs, so the issuer’s public key verifies.',
    '-the browser’s own session key|Session keys come later.']],
  [13, 'About how large must an RSA modulus be to match a 256-bit elliptic-curve key?', [
    '-256 bits|It could be factored on a laptop.', '-1 024 bits|About 80-bit security.',
    '+3 072 bits|Both give about 128-bit security.', '-15 360 bits|That matches 256-bit security.']],
  [13, 'Which algorithm is a post-quantum SIGNATURE scheme?', [
    '-ML-KEM|It is a key-encapsulation mechanism.', '+ML-DSA|A lattice signature, FIPS 204.',
    '-X25519|A classical key exchange.', '-ECDSA|Broken by Shor’s algorithm.']],
  [14, 'Which TLS 1.3 message proves that the server holds the private key of its certificate?', [
    '-ServerHello|It carries the key share and chosen cipher.', '-Certificate|Anybody can copy a public certificate.',
    '+CertificateVerify|It is a signature on the handshake transcript.', '-NewSessionTicket|It is for later resumption.']]
];

const PART_B = [
  [1, 'Eve intercepts one ciphertext of a correctly used one-time pad. Which statements are TRUE?', [
    '+Every message of that length is still possible|For each message there is exactly one key that fits.',
    '-A powerful enough computer finds the only readable plaintext|Trying all keys yields all messages, including every readable one.',
    '+The ciphertext does not change the probabilities Eve gave to the messages|This is the definition of perfect secrecy.',
    '-If Eve changes the ciphertext, the receiver will notice|The pad gives no integrity.',
    '-The pad hides the length of the message as well|The ciphertext has the length of the message.']],
  [1, 'Which statements about perfect and semantic security are TRUE?', [
    '+Semantic security considers only attackers with realistic computing power|It is a computational notion.',
    '+Perfect secrecy holds even against unlimited computing power|It is information-theoretic.',
    '+A cipher with a key shorter than the message can be semantically secure|Stream ciphers built on a secure PRG do this.',
    '-AES-128 in a good mode is perfectly secret for long files|The key is shorter than the file, so it cannot be.',
    '-Semantic security allows Eve to learn one chosen bit of the message|She may learn essentially nothing beyond the length.']],
  [1, 'A shift cipher moves every letter of a message by the same random amount from 0 to 25. Which statements are TRUE?', [
    '+It is perfectly secret for a single one-letter message|There are 26 equally likely keys for 26 messages.',
    '-It is also perfectly secret for two-letter messages|There are 676 messages but only 26 keys.',
    '+Eve can tell an encryption of AA from one of AB with certainty|AA always gives two equal letters, AB never does.',
    '-Trying all 26 keys reveals a one-letter message|All 26 letters appear, so she learns nothing.',
    '-A new random shift for each letter would make it weaker|That would be a one-time pad over 26 letters.']],
  [2, 'Which statements about ChaCha20 are TRUE?', [
    '+It can produce any part of the keystream directly, without the parts before it|A block counter is part of the input.',
    '+Its nonce can be sent in the clear|It has to be unique, not secret.',
    '-On its own it detects changes to the ciphertext|It needs Poly1305 for that.',
    '-Known plaintext reveals the key|It reveals keystream only, and the key cannot be computed from it.',
    '-Its 256-bit key must be as long as the message|That is the one-time pad.']],
  [2, 'Which statements about pseudorandom generators are TRUE?', [
    '+If no efficient test can predict the next bit, the output passes every efficient test|Yao’s theorem.',
    '-Passing a large set of statistical tests proves a PRG secure|An LCG may pass many tests and still be predictable.',
    '+The future output of an LCG can be computed from a few of its outputs|It is a linear recurrence.',
    '-A PRG turns a 128-bit seed into a megabyte of truly random bits|There are at most 2<sup>128</sup> possible outputs.',
    '+A plain LFSR of length L can be recovered from 2L consecutive output bits|Berlekamp–Massey, or a linear system.']],
  [2, 'Two different messages were encrypted with the same keystream. Which statements are TRUE?', [
    '+XORing the two ciphertexts removes the keystream|c1 ⊕ c2 = m1 ⊕ m2.',
    '-The leak needs both messages to have equal length|The overlapping part leaks in any case.',
    '-A 256-bit key prevents the leak|The key size does not matter: the keystream cancels.',
    '+A correct guess of a word in one message reveals the other at that place|This is crib dragging.',
    '-Eve must first find the key|She never needs it.']],
  [3, 'Which statements about AES are TRUE?', [
    '+MixColumns spreads a change in one byte over its whole column|This gives diffusion.',
    '+AES-128 uses 10 rounds and AES-256 uses 14|AES-192 uses 12.',
    '-ShiftRows depends on the key|Only AddRoundKey uses key material.',
    '+Without SubBytes, AES could be broken with linear algebra|Every other step is linear or affine.',
    '-The block grows to 256 bits when the key is 256 bits|The block is always 128 bits.']],
  [3, 'Which statements about PRFs and PRPs are TRUE?', [
    '+Under one key, a block cipher never maps two different blocks to the same output|It is a permutation.',
    '-Every PRF must be invertible|Only a PRP has an inverse.',
    '+A PRF may give equal outputs for two different inputs|It behaves like a random function.',
    '-A secure PRP is a secure way to encrypt many blocks one by one|That is ECB: equal blocks show.',
    '-A few queries distinguish AES from a random function|It takes about 2<sup>64</sup> blocks (birthday bound).']],
  [3, 'Which statements about DES and 3DES are TRUE?', [
    '+DES fell to exhaustive search of its 56-bit key|Dedicated machines did it in days in the 1990s.',
    '-Double DES gives 112-bit security|Meet-in-the-middle reduces it to about 2<sup>57</sup>.',
    '+3DES with k1 = k2 = k3 is the same as single DES|E, D, E: the first two cancel. This allowed compatibility.',
    '-A longer key also fixed the small DES block|3DES still has 64-bit blocks.',
    '-The Feistel function F of DES must be invertible|The Feistel structure can be undone for any F.']],
  [4, 'Which statements about modes of operation are TRUE?', [
    '+CTR needs no padding|The keystream is cut to the message length.',
    '+CBC can be decrypted in parallel but not encrypted in parallel|Encrypting needs the previous ciphertext block first.',
    '-The IV of CBC must be kept secret|It is sent with the ciphertext.',
    '-CTR decryption uses the inverse cipher D|It uses E in both directions.',
    '+In ECB, equal plaintext blocks give equal ciphertext blocks|This is the famous penguin picture.']],
  [4, 'Messages are padded with PKCS#7 and encrypted with AES-CBC. Which statements are TRUE?', [
    '+A 13-byte message ends with the bytes 03 03 03|Three bytes are missing, so each has the value 03.',
    '-The padding protects the message from changes|It is no integrity check.',
    '+A 16-byte message gets a whole extra block|Otherwise the end could not be found without ambiguity.',
    '-Padding bytes are always 00|Their value is the number of padding bytes.',
    '-CTR mode needs the same padding|Stream modes need none.']],
  [4, 'Which statements about IVs, nonces and limits are TRUE?', [
    '+A CBC IV has to be unpredictable, while a CTR nonce only has to be unique|Predictable IVs led to BEAST.',
    '+Flipping a bit of a CBC IV flips the same bit of the first plaintext block|m1 = D(k, c1) ⊕ IV.',
    '-A longer key raises the number of blocks before a ciphertext collision|That depends on the block size.',
    '+With 64-bit blocks, a repeated block is likely after about 2<sup>32</sup> blocks|2<sup>32</sup> · 8 bytes = 32 GiB (Sweet32).',
    '-One flipped ciphertext bit garbles a whole block in CTR|It flips just that bit.']],
  [5, 'Which statements about a secure MAC are TRUE?', [
    '+The verifier needs the same secret key as the sender|So either side could have made the tag.',
    '-It hides the message|A MAC gives integrity only.',
    '-On its own it stops an old message from being sent again|Replay needs a counter, nonce or timestamp.',
    '+Tags on many chosen messages do not help Eve to tag a new one|This is the MAC security game.',
    '-An 8-bit tag is safe if the key has 256 bits|A random tag is right once in 256 tries.']],
  [5, 'Which statements about HMAC are TRUE?', [
    '+It resists the length extension that breaks H(k ‖ m)|The outer hash hides the inner state.',
    '-It needs a new nonce for every message|HMAC is deterministic and needs none.',
    '+It hashes twice, using the key both times|H(k⊕opad ‖ H(k⊕ipad ‖ m)).',
    '+Its tag should be compared in constant time|An early exit leaks how many bytes were right.',
    '-Anyone who knows SHA-256 can check the tag|The key is required.']],
  [5, 'Which statements about MAC constructions are TRUE?', [
    '+A one-time polynomial MAC is secure even against unlimited computing power|Provided its key is used for one message.',
    '-CBC-MAC is safer if all intermediate blocks are sent with the tag|This makes forgery easy.',
    '+A Carter–Wegman MAC hides the polynomial hash with a value made from a nonce|tag = hash ⊕ F(k, nonce), or a sum.',
    '-Two messages with the same nonce are harmless in Poly1305|They reveal the one-time key material.',
    '-Plain CBC-MAC is secure for messages of different lengths|Use CMAC instead.']],
  [6, 'Which statements about ideal and real hash functions are TRUE?', [
    '+Finding a preimage for a 256-bit hash costs about 2<sup>256</sup>|No birthday shortcut.',
    '+A collision-resistant hash is also second-preimage resistant|A second preimage is itself a collision.',
    '-SHA-3 can be length-extended just like SHA-256|The sponge keeps part of the state hidden.',
    '+Every hash with a fixed output length has collisions|There are more inputs than outputs.',
    '-Being one-way means that short inputs cannot be guessed|Eve can hash all likely inputs.']],
  [6, 'Which statements about storing passwords are TRUE?', [
    '+Users with equal passwords get different hashes if salts are used|The salt is an input to the hash.',
    '-The salt has to be kept secret|It sits next to the hash.',
    '-SHA-256 is a good choice because it is fast|Speed helps the attacker.',
    '+A memory-hard function such as Argon2 slows down GPU guessing|Each guess needs much memory.',
    '-A salt makes a weak password strong|One user’s weak password can still be guessed.']],
  [6, 'Which statements about hash constructions are TRUE?', [
    '+From SHA-256(m) and the length of m, Eve can compute the hash of a longer message|Merkle–Damgård length extension.',
    '+A Merkle proof for one of 1 024 files contains 10 hashes|log<sub>2</sub> 1 024 = 10.',
    '-MD5 is still acceptable for signing documents|Collisions take seconds.',
    '-A hash printed on the same page as a download stops an attacker who controls the page|She replaces both.',
    '-Merkle–Damgård stays collision resistant if its compression function is not|The proof needs that assumption.']],
  [7, 'Which statements about AES-GCM are TRUE?', [
    '+Repeating a nonce can also let Eve forge tags|She can solve for the hash key H.',
    '+A counter that never repeats is a good 96-bit nonce|Uniqueness is all that is needed.',
    '-The associated data is encrypted together with the message|It is only authenticated.',
    '-The nonce must be sent encrypted|It is public.',
    '+A record header can be protected as associated data|Changing it makes the tag fail.']],
  [7, 'Which statements about authenticated encryption are TRUE?', [
    '+It combines CPA security with ciphertext integrity|This is the definition.',
    '-CBC with a random IV is authenticated encryption|It is only CPA-secure.',
    '+It also gives security against chosen-ciphertext attacks|Eve cannot make any new valid ciphertext.',
    '-AES-CTR plus an encrypted CRC32 is authenticated encryption|CRC is linear and can be fixed after a change.',
    '-It hides the length of the message|Length still shows unless you pad.']],
  [7, 'Which statements about using AEAD in practice are TRUE?', [
    '+Separate keys for each direction allow both sides to count nonces from 0|The pair (key, nonce) stays unique.',
    '-A receiver may use the plaintext before the tag is checked|It must wait.',
    '+In AES-GCM-SIV a repeated nonce shows only whether the same message was sent twice|It is resistant to nonce misuse.',
    '-Cutting the tag to 32 bits does not change security|Forgery gets much easier.',
    '-AEAD rejects a replayed record by itself|The copy has a valid tag. The protocol must track numbers.']],
  [9, 'Which statements about Diffie–Hellman are TRUE?', [
    '+Whoever computes discrete logarithms can break it|From A = g<sup>a</sup> she gets a.',
    '-The shared key is g<sup>a+b</sup>|It is g<sup>ab</sup>. A·B gives g<sup>a+b</sup>.',
    '+Fresh, deleted exponents give forward secrecy|A later theft finds nothing to decrypt with.',
    '-It proves the identity of the other side|It needs signatures or another form of authentication.',
    '+Mod p it needs much longer keys than on elliptic curves|Index-calculus attacks work mod p.']],
  [9, 'Diffie–Hellman is run with p = 13. Which statements are TRUE?', [
    '+g = 2 is a generator|2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7, 1: all 12 values.',
    '-g = 4 is a generator|4 = 2<sup>2</sup> has order 6.',
    '+With g = 3 only three shared keys are possible|3, 9, 1: the order is 3.',
    '-The multiplicative group has 13 elements|It has p − 1 = 12.',
    '-Every g except 1 is a generator|Only 2, 6, 7 and 11 are.']],
  [9, 'Which statements about public-key cryptography are TRUE?', [
    '+100 users need 4 950 pairwise symmetric keys but only 100 key pairs|100 · 99 / 2 = 4 950.',
    '-A message to Bob is encrypted with Alice’s public key|With Bob’s.',
    '+A public key needs protection against replacement, not against reading|Authenticity matters, secrecy does not.',
    '-It has replaced AES because it is faster|It is much slower.',
    '-Public-key encryption can be perfectly secret|An unlimited attacker can try all inputs using the public key.']],
  [10, 'Which statements about RSA are TRUE?', [
    '+Whoever factors N can compute d|φ(N) = (p − 1)(q − 1) gives d.',
    '-d is the inverse of e modulo N|Modulo φ(N).',
    '+In textbook RSA, c1·c2 mod N encrypts m1·m2 mod N|It is multiplicatively homomorphic, so malleable.',
    '-Two users can safely share N if they have different exponents|Each could factor N from their own e and d.',
    '+The same m always gives the same c in textbook RSA|It is deterministic, so not CPA-secure.']],
  [10, 'Which statements about ElGamal are TRUE?', [
    '+Reusing k for two messages reveals their ratio|c2/c2′ = m/m′.',
    '-Its security rests on factoring|On Diffie–Hellman problems.',
    '+Encrypting one message twice normally gives different ciphertexts|Each uses a fresh k.',
    '-The receiver needs to be told k|She uses her private key x: c1<sup>x</sup>.',
    '-The ciphertext is as short as the message|It is a pair, twice as long.']],
  [10, 'Which statements about RSA-OAEP and hybrid encryption are TRUE?', [
    '+OAEP adds randomness, so equal messages encrypt differently|This is needed for CPA security.',
    '-RSA-2048 can encrypt a 1 MB file in one operation|The input must be smaller than N.',
    '-RSA-2048 is as strong as a 2 048-bit symmetric key|About 112 bits.',
    '+In a hybrid scheme the bulk data is encrypted with a symmetric key|Usually with an AEAD.',
    '-Hybrid encryption with AES-CBC and no MAC protects integrity|CBC alone can be changed.']],
  [11, 'Which statements about Bleichenbacher’s attack on RSA PKCS#1 v1.5 are TRUE?', [
    '+It uses the server’s answer on whether the padding is valid|It is a padding oracle.',
    '-It recovers the private exponent d|It decrypts one chosen ciphertext.',
    '+It relies on multiplying c by s<sup>e</sup>|This multiplies the hidden message by s.',
    '-RSA-4096 prevents it|The leak does not depend on the key length.',
    '-It works only against CBC mode|It is an attack on RSA encryption.']],
  [11, 'Which statements about CBC padding-oracle attacks are TRUE?', [
    '+They reveal the plaintext but not the AES key|The oracle reveals D(k, c) for chosen blocks.',
    '+A difference in reply time can be enough|The oracle does not have to be an error text.',
    '-Only the last block of a message can be decrypted|Any block can be sent as the last one.',
    '+They need at most about 256 queries per byte|One byte value is found at a time.',
    '-They work against AES-GCM as well|GCM has no padding and checks the tag first.']],
  [11, 'Which statements about CCA security are TRUE?', [
    '+Eve may ask for decryptions of modified versions of the challenge|Everything but the challenge itself.',
    '-CTR without a MAC is CCA-secure since it has no padding|Flip a bit, ask for decryption, flip it back.',
    '+Checking a MAC over the ciphertext first stops these attacks|Modified ciphertexts are rejected.',
    '-One common error text always removes the oracle|Timing may still differ.',
    '-A CCA-secure scheme has to be deterministic|Deterministic schemes are not even CPA-secure.']],
  [12, 'Which statements about digital signatures are TRUE?', [
    '+Anyone with the public key can verify them|No shared secret is needed.',
    '-The signer uses the receiver’s public key|The signer’s own private key.',
    '+They support non-repudiation, unlike MACs|Only one party holds the signing key.',
    '-Signing a message also encrypts it|The message stays readable.',
    '+Hashing first breaks the multiplicative trick against textbook RSA|H(m1)·H(m2) is not H(m1·m2).']],
  [12, 'Which statements about certificates are TRUE?', [
    '+A certificate binds a name to a public key|The CA signs this binding.',
    '-It contains the private key of the site|Never.',
    '+The client must check the name, the dates and the chain|A valid chain for another name is not enough.',
    '-The CA must know the site’s private key|A signing request contains only the public key.',
    '-A root certificate is trusted because its self-signature is correct|Because it is in the trust store.']],
  [12, 'Which statements about the web PKI are TRUE?', [
    '+Any trusted CA can technically issue a certificate for any name|The weakest CA matters.',
    '-Certificate Transparency makes wrong certificates impossible|It makes them visible.',
    '-With OCSP stapling the browser asks the CA itself|The server attaches a signed status.',
    '+A stolen intermediate CA key lets the thief issue certificates that browsers accept|Until the intermediate is revoked.',
    '-Expiry of a certificate means its key was stolen|It is a planned end date.']],
  [13, 'On y² = x³ + 2x + 2 (mod 17), G = (5, 1) has order 19. Which statements are TRUE?', [
    '+2·G = (6, 3)|λ = (3·25 + 2)/(2·1) = 77/2 = 13 mod 17, x = 169 − 10 = 6, y = 13(5 − 6) − 1 = 3.',
    '+18·G = (5, 16)|18G = −G, and −1 = 16 mod 17.',
    '-19·G = G|19G = O, the point at infinity.',
    '-2·G = (10, 2)|Points are not doubled coordinate by coordinate.',
    '+10·G + 12·G = 3·G|22 mod 19 = 3.']],
  [13, 'Which statements about elliptic curves and ECDSA are TRUE?', [
    '+P-256 gives about 128-bit security|The best general attack costs about √n.',
    '-The value r of a signature must stay secret|It is part of the signature.',
    '+Knowing the nonce k of one signature reveals the private key|d = (s·k − h)/r mod n.',
    '-Ed25519 needs a fresh random number for every signature|Its nonce is derived by hashing.',
    '-Two points are added by adding their coordinates|Use the line through them.']],
  [13, 'Which statements about the quantum threat are TRUE?', [
    '+Traffic recorded today could be decrypted later|“Harvest now, decrypt later”.',
    '-A 521-bit curve resists Shor’s algorithm|Shor scales to all practical curve sizes.',
    '+Grover’s algorithm leaves AES-256 with about 128-bit security|A quadratic speed-up.',
    '+ML-DSA and SLH-DSA are signature schemes|Lattice-based and hash-based.',
    '-ML-KEM is based on factoring|On module learning with errors.']],
  [14, 'Which statements about TLS 1.3 are TRUE?', [
    '+Finished is a MAC over the whole handshake transcript|A changed message is noticed.',
    '+Client and server write with different keys|HKDF derives one per direction.',
    '-CBC cipher suites remain available|Only AEAD suites remain.',
    '-CertificateVerify is made by the CA|By the server’s own private key.',
    '+Session keys are derived from the (EC)DHE secret with HKDF|The raw secret is not used as a key.']],
  [14, 'Which statements about attacks on TLS 1.3 are TRUE?', [
    '+Removing strong ciphers from ClientHello is noticed|The transcript is signed and MACed.',
    '-A certificate key stolen today opens sessions recorded last year|Ephemeral key shares are gone.',
    '+0-RTT should be used only for requests that are safe to repeat|Early data can be replayed.',
    '-The server’s random value must stay secret|It is sent in the clear.',
    '-TLS hides the IP addresses of both sides|They are in the IP header.']],
  [14, 'Which statements about TLS 1.3 sessions are TRUE?', [
    '+Resuming with a PSK plus (EC)DHE keeps forward secrecy for the new data|The fresh share provides it.',
    '-The client must always present a certificate|Client authentication is optional.',
    '+Swapping two records makes the tag check fail|The nonce is made from the sequence number.',
    '-0-RTT data has forward secrecy like all other data|It depends only on the PSK.',
    '-Plain TLS 1.3 always hides the name of the site (SNI)|ClientHello is in the clear without ECH.']]
];

const CASES = [
  { name: 'Tulpar Med', intro: 'Tulpar Med is a fictional telemedicine company. All small numbers are toy values.',
    rows: [
      ['1. Patient portal', 'TLS 1.2 with RSA key transport, AES-128-GCM', 'same RSA key for 3 years'],
      ['2. Lab uploads', 'AES-CTR, one key; nonce = the date', 'many uploads per day'],
      ['3. Backup tapes', 'AES-256-CBC, random IV', 'no MAC'],
      ['4. Prescription tags', 'tag = SHA-256(k ‖ m)', 'm is public'],
      ['5. X-ray index', 'file name = first 16 hex digits of SHA-256', 'anyone can upload'],
      ['6. Staff logins', 'SHA-256(password)', 'no salt'],
      ['7. Device updates', 'textbook RSA signatures, no hash', 'N = 33, e = 3'],
      ['8. Ward sensors', 'Diffie–Hellman, p = 23, g = 5', 'key shares not signed']],
    qs: [
      [14, 'An attacker recorded portal traffic (row 1) for two years. Today she steals the server’s RSA private key. What can she read?', [
        '-only sessions that start after today|She can also open old ones, because RSA transport has no forward secrecy.',
        '+all the recorded sessions|Each premaster secret was encrypted to this key, so she can decrypt every one.',
        '-nothing, because AES-128-GCM is unbroken|She does not attack AES: she obtains its keys.',
        '-only the certificates|These were public anyway.']],
      [14, 'Which change to row 1 would have protected the recorded sessions?', [
        '-RSA-4096 instead of RSA-2048|A stolen key is stolen at any length.', '-AES-256 instead of AES-128|The AES key would still be recovered.',
        '+TLS 1.3 with ephemeral (EC)DHE|The key shares are deleted, so the certificate key opens nothing.',
        '-a certificate from a better CA|This does not change the key exchange.']],
      [4, 'Two lab files were uploaded on one day (row 2). In hex, the first byte of file 1 is m1 = 52, and the ciphertext bytes are c1 = A7, c2 = B1. The first byte of file 2 is:', [
        '+44|m2 = m1 ⊕ c1 ⊕ c2 = 52 ⊕ 16 = 44.', '-16|This is c1 ⊕ c2, which equals m1 ⊕ m2.',
        '-F5|This is the keystream byte m1 ⊕ c1.', '-E3|This is m1 ⊕ c2.']],
      [4, 'On a backup tape (row 3) someone flips one bit of ciphertext block c<sub>5</sub>. What happens at restore?', [
        '-the restore stops with an integrity error|There is no MAC to check.',
        '-only one bit of m<sub>5</sub> changes|That would be CTR.',
        '-every block from m<sub>5</sub> on is garbled|CBC decryption recovers after one block.',
        '+m<sub>5</sub> is garbled and one bit of m<sub>6</sub> flips, with no alarm|m6 = D(k, c6) ⊕ c5, and nothing detects it.']],
      [5, 'Eve sees a prescription m and its tag (row 4) and knows the length of k. What can she do?', [
        '-compute k from the tag|SHA-256 is one-way.',
        '+append text to m and compute a valid tag|Length extension continues from the known state.',
        '-replace m by any text she likes|She can only extend what was tagged.',
        '-nothing, as SHA-256 has no known collisions|The attack needs no collision.']],
      [6, 'Eve wants any two different X-rays with the same name (row 5). She must hash about:', [
        '-2<sup>16</sup> files|Too few: 16 digits are 64 bits.', '+2<sup>32</sup> files|64 bits, and the birthday bound is the square root.',
        '-2<sup>64</sup> files|That is for matching one given name.', '-2<sup>128</sup> files|That is for full SHA-256.']],
      [6, 'The login table (row 6) leaks. What makes this design especially weak?', [
        '-SHA-256 can be inverted|It cannot. Passwords are guessed.', '-the hashes are too short|256 bits is enough.',
        '-SHA-256 is too slow for guessing|It is very fast, which helps the attacker.',
        '+one list of hashed guesses can be compared with all accounts at once|Without a salt, equal passwords have equal hashes.']],
      [12, 'Row 7: the signatures on 2 and 3 are σ(2) = 29 and σ(3) = 9, with N = 33. Which is a valid signature on 6?', [
        '-5|This is 29 + 9 mod 33. Signatures multiply, they do not add.', '+30|29 · 9 = 261 = 30 mod 33. Check: 30<sup>3</sup> mod 33 = 6.',
        '-18|18<sup>3</sup> mod 33 = 24, not 6.', '-27|27<sup>3</sup> mod 33 = 15, not 6.']],
      [9, 'Row 8: a sensor has the secret a = 6. Mallory replaces the server’s share by her own, 5<sup>3</sup> mod 23 = 10. Which key does the sensor now share with Mallory?', [
        '+6|10<sup>6</sup> mod 23 = 6. Mallory gets the same: A = 8 and 8<sup>3</sup> mod 23 = 6.',
        '-8|This is the sensor’s public value 5<sup>6</sup>.', '-10|This is Mallory’s public value.', '-3|This is Mallory’s secret.']],
      [13, 'Which rows use public-key methods that Shor’s algorithm would break?', [
        '-rows 2 and 3|AES is affected only by Grover’s algorithm.', '-rows 4, 5 and 6|These use hashes.',
        '+rows 1, 7 and 8|RSA key transport, RSA signatures and Diffie–Hellman.', '-all eight rows|Symmetric methods and hashes survive.']]
    ] },
  { name: 'Altyn Drive', intro: 'Altyn Drive is a fictional car-sharing company. All small numbers are toy values.',
    rows: [
      ['1. App – cloud', 'TLS 1.3 with X25519, ECDSA certificate', 'location history, sensitive for 20 years'],
      ['2. Key fob – car', 'fob sends "UNLOCK" and HMAC-SHA-256(k, "UNLOCK")', 'no counter'],
      ['3. Telemetry', 'AES-GCM, one key, random 96-bit nonces', '2<sup>40</sup> messages per year'],
      ['4. Service port', '8-byte CMAC tag, compared byte by byte', 'stops at the first wrong byte'],
      ['5. Trip import', 'AES-CBC with PKCS#7', 'replies “bad padding”'],
      ['6. Firmware', 'ECDSA on a toy curve', 'order n = 19'],
      ['7. Partner link', 'textbook ElGamal', 'p = 23'],
      ['8. ID photos', 'AES-256-ECB on raw images', 'cloud storage']],
    qs: [
      [5, 'A thief records one radio message of the fob (row 2). What can he do?', [
        '-compute the key k|HMAC does not reveal it.', '-nothing, because HMAC-SHA-256 is unforgeable|He forges nothing: he copies.',
        '+send the copy later and open the car|The message never changes, so a replay is valid.', '-make a valid “START” message|This would need a new tag.']],
      [14, 'Which change fixes row 2?', [
        '+the car sends a fresh random challenge, and the fob MACs it|An old answer does not fit a new challenge.',
        '-a 512-bit HMAC key|The replay does not depend on the key.', '-encrypting the same message with AES-ECB|The same ciphertext can be replayed.',
        '-a longer tag|A copied tag is correct at any length.']],
      [7, 'In row 3, when does a repeated nonce become likely (about 50%)?', [
        '-after 2<sup>96</sup> messages, so never|This ignores the birthday effect.',
        '-after 2<sup>40</sup> messages, in about one year|The probability is still tiny.',
        '-after 2<sup>32</sup> messages, in a few days|This is the cautious limit for one key, with a chance of about 2<sup>−33</sup>.',
        '+after about 2<sup>48</sup> messages, in about 256 years|√2<sup>96</sup> = 2<sup>48</sup>, and 2<sup>48</sup>/2<sup>40</sup> = 256. NIST still asks for a new key after 2<sup>32</sup> random nonces.']],
      [5, 'An attacker at the service port (row 4) can measure time exactly. To forge a tag she needs at most about:', [
        '-256 tries|That is one byte.', '+2 048 tries|8 bytes · 256 guesses.', '-2<sup>32</sup> tries|There is no birthday effect here.', '-2<sup>64</sup> tries|Only if the comparison leaked nothing.']],
      [11, 'Row 5, hex values: the real last byte of the previous block is 7F. With 2C in its place, the server accepts the padding, and the last plaintext byte is then 01. The real last plaintext byte is:', [
        '+52|I = 2C ⊕ 01 = 2D, and 2D ⊕ 7F = 52.', '-53|This is 2C ⊕ 7F and forgets the 01.', '-2D|This is the intermediate byte I.', '-7E|This is 7F ⊕ 01.']],
      [11, 'Which change to row 5 removes the oracle properly?', [
        '-AES-256 instead of AES-128|The leak is not in the cipher.', '-a random delay on errors|Averaging removes the noise.',
        '-a limit of 100 requests per minute|It only slows the attack.', '+AES-GCM, with nothing returned if the tag is wrong|Changed ciphertexts are rejected in one way, before use.']],
      [13, 'Two firmware files (row 6) were signed with the same nonce: (h1, r, s1) = (5, 3, 16) and (h2, r, s2) = (11, 3, 8), mod 19. Useful inverses: 8<sup>−1</sup> = 12, 3<sup>−1</sup> = 13. The private key d is:', [
        '-4|This is the nonce k.', '+7|k = (5 − 11)/(16 − 8) = 13 · 12 = 4. d = (16 · 4 − 5)/3 = 2 · 13 = 7 mod 19.',
        '-13|This is 3<sup>−1</sup>, or h1 − h2.', '-12|This is 8<sup>−1</sup> = (s1 − s2)<sup>−1</sup>.']],
      [10, 'On the partner link (row 7), (c1, c2) encrypts the amount 6. An attacker sends (c1, 3·c2 mod 23) instead. The partner decrypts:', [
        '-6|The change is not noticed and does have an effect.', '-9|Factors multiply the message, they are not added.',
        '+18|c2 = m · h<sup>k</sup>, so 3·c2 decrypts to 3m = 18 mod 23.', '-an error, because the tag is wrong|Textbook ElGamal has no tag.']],
      [4, 'What can the storage provider learn from the encrypted ID photos (row 8)?', [
        '-nothing, as AES-256 is unbroken|The mode leaks, not the cipher.', '+where equal image blocks lie, so outlines can be visible|ECB maps equal blocks to equal blocks.',
        '-the AES key, from equal blocks|Equality does not reveal the key.', '-only the date of upload|It learns more than this.']],
      [13, 'The company fears a quantum computer in 15 years. What should change FIRST in row 1?', [
        '-the ECDSA certificate, to ML-DSA|Forging needs a quantum computer at the time of the connection, so this can wait.',
        '-AES-GCM, to a post-quantum bulk cipher|AES with 256-bit keys is adequate.',
        '+the key exchange, to a hybrid such as X25519MLKEM768|Traffic recorded today could be opened within its 20 sensitive years.',
        '-X25519, to a larger curve|Shor breaks every practical curve.']]
    ] }
];

const NOTES = {
  1: ['Perfect secrecy: Pr[m | c] = Pr[m]. It needs |K| ≥ |M|.', 'One-time pad: c = m ⊕ k and k = m ⊕ c. The key is random, as long as m, and used once.', 'Advantage in this course: distance from a blind guess, |Pr[right] − ½|. 62% right means 12 points. 0% right means 50 points: just invert the answer.'],
  2: ['c = m ⊕ G(k). Same keystream twice: c1 ⊕ c2 = m1 ⊕ m2.', 'Bit flips pass straight through, so there is no integrity.', 'Avoid LCG (predictable) and RC4 (biased). Use ChaCha20 with a unique nonce.'],
  3: ['DES: 56-bit key, 64-bit block, 16 Feistel rounds. AES: 128-bit block, 10/12/14 rounds, not Feistel.', 'Meet-in-the-middle: 2DES ≈ 2<sup>57</sup>, 3DES ≈ 2<sup>112</sup>, paid for with memory.', 'Differential attack: (x ⊕ k) ⊕ (x′ ⊕ k) = x ⊕ x′, so the key cancels.', 'Side channels, such as cache timing, attack the code and not the cipher.'],
  4: ['CBC: c<sub>i</sub> = E(k, m<sub>i</sub> ⊕ c<sub>i−1</sub>), m<sub>i</sub> = D(k, c<sub>i</sub>) ⊕ c<sub>i−1</sub>. The IV must be unpredictable.', 'Flip a bit in CBC c<sub>i</sub>: m<sub>i</sub> is garbled and the same bit of m<sub>i+1</sub> flips. In CTR only that bit flips.', 'CTR: c<sub>i</sub> = m<sub>i</sub> ⊕ E(k, nonce ‖ i). The nonce must be unique.', 'Deterministic encryption, including ECB, is never CPA-secure.', 'Block collisions come after about 2<sup>n/2</sup> blocks. For 64-bit blocks that is 32 GiB.'],
  5: ['CBC-MAC with mixed lengths: if t = tag(m), then (m, m ⊕ t) also has tag t. Fix: CMAC.', 'HMAC = H(k⊕opad ‖ H(k⊕ipad ‖ m)). H(k ‖ m) can be extended.', 'Early-exit comparison: 256 tries per byte instead of 256<sup>bytes</sup>.', 'A MAC does not stop replay, and does not prove authorship to a third party.'],
  6: ['n-bit hash: collision 2<sup>n/2</sup>, preimage and second preimage 2<sup>n</sup>.', 'One hex digit is 4 bits. Truncating to n bits leaves n/2 bits of collision resistance.', 'Passwords: a salt and a slow, memory-hard function.'],
  7: ['Encrypt-then-MAC: check the tag, then decrypt. MAC-then-encrypt with CBC led to padding oracles.', 'GCM = CTR + GMAC. A repeated nonce leaks m1 ⊕ m2 and the authentication key.', 'Associated data: authenticated, not encrypted.', 'Random 96-bit nonces: a repeat is likely near 2<sup>48</sup>. Change keys long before.'],
  9: ['A = g<sup>a</sup>, B = g<sup>b</sup>, key = B<sup>a</sup> = A<sup>b</sup> = g<sup>ab</sup> mod p.', 'g is a generator if its powers give all p − 1 values.', 'Without authentication, a middleman shares one key with each side.', 'Fast powers: square repeatedly, then multiply what you need. Cost: (bits − 1) squarings plus (ones − 1) multiplications. The same count holds for double-and-add on curves.', 'Reject A = 1 and A = p − 1: the key would be only 1 or p − 1.'],
  10: ['RSA: N = pq, φ = (p−1)(q−1), e·d = 1 mod φ, c = m<sup>e</sup>, m = c<sup>d</sup> mod N.', 'If φ(N) leaks: p + q = N − φ + 1. If two moduli share a prime: gcd(N1, N2) finds it. e must satisfy gcd(e, φ) = 1.', 'ElGamal: c1 = g<sup>k</sup>, c2 = m·h<sup>k</sup>, m = c2·(c1<sup>x</sup>)<sup>−1</sup> mod p. Never reuse k.', 'Both are malleable in textbook form. Use RSA-OAEP or a hybrid with an AEAD.'],
  11: ['CCA: Eve may decrypt anything except the challenge. Malleable means not CCA-secure.', 'Padding oracle: I = g ⊕ 01, real byte = I ⊕ real previous byte. For padding 02, send I ⊕ 02.', 'Fix: an AEAD, or Encrypt-then-MAC with the tag checked first.'],
  12: ['EUF-CMA: Eve wins with a valid signature on a message she never had signed.', 'Textbook RSA: σ1·σ2 signs m1·m2. Hash first. A hash collision then gives a shared signature.', 'Certificate checks: chain, name, dates, revocation (CRL or OCSP). CT logs show wrong issuance.', 'OCSP tells the CA which sites you visit, and stapling avoids this. Short lifetimes limit the use of stolen keys.'],
  13: ['Add: λ = (y2−y1)/(x2−x1). Double: λ = (3x²+a)/(2y). x3 = λ²−x1−x2, y3 = λ(x1−x3)−y1.', 'Order n: reduce the multiplier mod n. −(x, y) = (x, −y).', 'ECDSA: s = k<sup>−1</sup>(h + r·d). Same k means same r. Then k = (h1−h2)/(s1−s2) and d = (s·k−h)/r mod n.', 'Shor breaks RSA, DH and ECC. Grover halves symmetric strength. ML-KEM is for keys, ML-DSA and SLH-DSA for signatures.', 'LWE: b = A·s + e. Without the error e it is plain linear algebra.'],
  14: ['Full handshake: 1 round trip. ClientHello, ServerHello, then encrypted: Certificate, CertificateVerify, Finished.', 'CertificateVerify proves possession of the key. Finished protects the transcript.', 'Ephemeral (EC)DHE gives forward secrecy. RSA key transport was removed.', '0-RTT is encrypted but can be replayed and has no forward secrecy.']
};
