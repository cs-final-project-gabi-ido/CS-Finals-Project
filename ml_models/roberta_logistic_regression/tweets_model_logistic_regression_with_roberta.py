import pandas as pd
from sklearn.model_selection import train_test_split
from transformers import AutoTokenizer, AutoModel
import torch
from torch import nn ##neurons network
from tqdm import tqdm
from sklearn.metrics import classification_report


def load_data_file():
    fd = pd.read_csv('final_data.csv')
    return fd

def data_split(fd):
    train_df, test_df = train_test_split(fd, test_size=0.2, stratify=fd["label"]) ## spliting our data to 80% train and 20% test
    train_posts, train_labels = train_df["tweet_content"], train_df["label"]
    test_posts, test_labels = test_df["tweet_content"], test_df["label"]
    return (train_posts, train_labels), (test_posts, test_labels)

def load_sbert_model():
    model_name = "cardiffnlp/twitter-roberta-base"

    tokenizer = AutoTokenizer.from_pretrained(model_name)
    roberta_model = AutoModel.from_pretrained(model_name)

    roberta_model.eval()
    return tokenizer, roberta_model

from tqdm import tqdm
import torch

def convert_to_embeddings(tweets, tokenizer, roberta_model, batch_size=32, device="cpu"):
    roberta_model.to(device)
    roberta_model.eval()

    embeddings_list = []

    for i in tqdm(range(0, len(tweets), batch_size)):
        batch = tweets[i:i + batch_size]

        inputs = tokenizer(
            batch,
            padding=True,
            truncation=True,
            max_length=512,
            return_tensors="pt"
        )

        # להעביר ל־GPU אם יש
        inputs = {k: v.to(device) for k, v in inputs.items()}

        with torch.no_grad():
            outputs = roberta_model(**inputs)

            # mean pooling
            embeddings = outputs.last_hidden_state.mean(dim=1)

            embeddings_list.append(embeddings.cpu())

    return torch.cat(embeddings_list, dim=0)

def define_model(X_train):
    number_of_features = X_train.shape[1]
    print(number_of_features)
    model = nn.Linear(number_of_features,1) ## initializing our model with the number of features and 1 output

    ## we choose the Cross Entropy with sigmoid function beacuse it works good on logistic regression
    # also, in MSE we might get realy small gradients that might make it hard for the model to train
    loss_fn = nn.BCEWithLogitsLoss()

    ## we are picking the adam optimizer in order to converge fast and using weight decay in order to prevent Overfitiing
    optimizer = torch.optim.Adam(model.parameters(), lr=0.001)

    # now we pick the Stochastic Gradient Descent optimizer with learning rate of 0.001
    # optimizer = torch.optim.SGD(model.parameters(), lr = 0.01)
    return model, optimizer, loss_fn
def train_model(optimizer, model, loss_fn, X_train, y_train):
    epochs = 5000
    for _ in range(epochs):
        optimizer.zero_grad()
        prediction = model(X_train)
        loss = loss_fn(prediction, y_train)
        loss.backward()
        optimizer.step()
        print(loss)

def evaluate_model(X, y, model):
    model.eval()
    with torch.no_grad():
        probs = torch.sigmoid(model(X))
        y_pred = (probs > 0.3).int().cpu().numpy()
        y_true = y.int().cpu().numpy()
        print(classification_report(y_true, y_pred, digits=4))    

def start_model():
    fd = load_data_file()
    (train_posts, train_labels), (test_posts, test_labels) = data_split(fd)
    tokenizer, roberta_model = load_sbert_model()
    X_train = convert_to_embeddings(train_posts.tolist(), tokenizer, roberta_model)
    X_test = convert_to_embeddings(test_posts.tolist(), tokenizer, roberta_model)
    y_train = torch.tensor(train_labels.values, dtype=torch.float32).reshape((-1, 1))
    y_test = torch.tensor(test_labels.values, dtype=torch.float32).reshape((-1, 1))
    model, optimizer, loss_fn = define_model(X_train)
    train_model(optimizer, model, loss_fn, X_train, y_train)
    evaluate_model(X_test, y_test, model)

if __name__ == '__main__':
    start_model()




